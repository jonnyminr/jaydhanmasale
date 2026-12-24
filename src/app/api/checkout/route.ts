import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/server/db";
import { checkRateLimit, extractClientIp } from "@/server/rate-limit";
import {
  checkoutRequestSchema,
  createCheckoutOrder,
} from "@/server/services/checkout-service";

const CHECKOUT_WINDOW_MS = 15 * 60 * 1000;
const CHECKOUT_MAX_PER_WINDOW = 12;

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const dbUser = await db.user.findUnique({
      where: { id: session.user.id },
      select: { phoneVerifiedAt: true },
    });
    if (!dbUser?.phoneVerifiedAt) {
      return NextResponse.json(
        {
          error: "Please verify your mobile number before proceeding to payment.",
          code: "PHONE_VERIFICATION_REQUIRED",
        },
        { status: 403 }
      );
    }

    const ip = extractClientIp(request.headers);
    const rate = checkRateLimit(
      `checkout:${session.user.id}:${ip}`,
      CHECKOUT_MAX_PER_WINDOW,
      CHECKOUT_WINDOW_MS
    );

    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many checkout attempts. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = checkoutRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid checkout payload" },
        { status: 400 }
      );
    }

    const checkoutOrder = await createCheckoutOrder(
      session.user.id,
      parsed.data
    );

    return NextResponse.json(checkoutOrder, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "ADDRESS_NOT_FOUND") {
        return NextResponse.json(
          { error: "Selected delivery address was not found." },
          { status: 404 }
        );
      }
      if (error.message === "VARIANT_UNAVAILABLE") {
        return NextResponse.json(
          { error: "One or more selected spices are no longer available." },
          { status: 400 }
        );
      }
      if (
        error.message === "BLEND_UNAVAILABLE" ||
        error.message === "INVALID_BLEND_COMPOSITION" ||
        error.message === "INVALID_ORDER_ITEM_REFERENCE"
      ) {
        return NextResponse.json(
          { error: "One or more custom masala blends are invalid or unavailable." },
          { status: 400 }
        );
      }
      if (error.message === "MAX_QUANTITY_EXCEEDED") {
        return NextResponse.json(
          { error: "Maximum 25 packs per weight variant allowed per order." },
          { status: 400 }
        );
      }
      if (
        error.message.startsWith("INSUFFICIENT_STOCK:") ||
        error.message.startsWith("INSUFFICIENT_INGREDIENT_STOCK:")
      ) {
        const productName = error.message.split(":")[1] || "an item";
        return NextResponse.json(
          { error: `Insufficient stock for ${productName}. Please update your bag.` },
          { status: 409 }
        );
      }
      if (error.message === "RAZORPAY_NOT_CONFIGURED") {
        return NextResponse.json(
          {
            error:
              "Razorpay test keys are not configured yet. Add RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and NEXT_PUBLIC_RAZORPAY_KEY_ID in .env.",
          },
          { status: 503 }
        );
      }
    }

    console.error("Checkout API error:", error);
    return NextResponse.json(
      { error: "Unable to initiate Razorpay checkout right now." },
      { status: 500 }
    );
  }
}
