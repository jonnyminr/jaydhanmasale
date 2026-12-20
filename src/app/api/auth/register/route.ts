import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isValidLocale } from "@/i18n/request";
import { checkRateLimit, extractClientIp } from "@/server/rate-limit";
import {
  createCustomerAccount,
  registerSchema,
} from "@/server/services/auth-service";

const REGISTER_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const REGISTER_MAX_PER_IP = 5;

export async function POST(request: Request) {
  try {
    const ip = extractClientIp(request.headers);
    const rate = checkRateLimit(
      `register:${ip}`,
      REGISTER_MAX_PER_IP,
      REGISTER_WINDOW_MS
    );

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many account creation attempts from this network. Please try again in 15 minutes.",
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400 }
      );
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const cookieLocale = (await cookies()).get("locale")?.value;
    const user = await createCustomerAccount({
      ...parsed.data,
      locale:
        parsed.data.locale ??
        (isValidLocale(cookieLocale) ? cookieLocale : "en"),
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "PHONE_TAKEN") {
        return NextResponse.json(
          { error: "An account with this mobile number already exists. Please log in with OTP." },
          { status: 409 }
        );
      }
      if (error.message === "EMAIL_TAKEN") {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }
    }

    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now. Please try again." },
      { status: 500 }
    );
  }
}
