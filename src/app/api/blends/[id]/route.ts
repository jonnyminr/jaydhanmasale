import { NextResponse } from "next/server";
import { getLocale } from "next-intl/server";
import { auth } from "@/auth";
import { isValidLocale, type Locale } from "@/i18n/request";
import { customBlendInputSchema } from "@/lib/blend";
import {
  getUserCustomBlendById,
  updateUserCustomBlend,
} from "@/server/services/blend-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const cookieLocale = await getLocale();
    const locale: Locale = isValidLocale(cookieLocale) ? cookieLocale : "en";

    const blend = await getUserCustomBlendById(session.user.id, id, locale);
    if (!blend) {
      return NextResponse.json(
        { error: "Custom blend not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ blend });
  } catch (error) {
    console.error("GET /api/blends/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to load custom blend." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = customBlendInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid blend input" },
        { status: 400 }
      );
    }

    const cookieLocale = await getLocale();
    const locale: Locale = isValidLocale(cookieLocale) ? cookieLocale : "en";

    const blend = await updateUserCustomBlend(
      session.user.id,
      id,
      parsed.data,
      locale
    );

    return NextResponse.json({ blend });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "BLEND_NOT_FOUND") {
        return NextResponse.json(
          { error: "Custom blend not found." },
          { status: 404 }
        );
      }
      if (error.message === "UNKNOWN_OR_INACTIVE_INGREDIENT") {
        return NextResponse.json(
          { error: "One or more selected ingredients are invalid or inactive." },
          { status: 400 }
        );
      }
      if (error.message.startsWith("INSUFFICIENT_INGREDIENT_STOCK:")) {
        const ingName = error.message.split(":")[1] || "an ingredient";
        return NextResponse.json(
          { error: `Insufficient stock for ${ingName}.` },
          { status: 409 }
        );
      }
    }

    console.error("PATCH /api/blends/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to update custom blend." },
      { status: 500 }
    );
  }
}
