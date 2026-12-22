import { NextResponse } from "next/server";
import { getLocale } from "next-intl/server";
import { auth } from "@/auth";
import { isValidLocale, type Locale } from "@/i18n/request";
import { customBlendInputSchema } from "@/lib/blend";
import {
  createUserCustomBlend,
  getBlendMakingFees,
  listUserCustomBlends,
} from "@/server/services/blend-service";

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const url = new URL(request.url);
    const queryLocale = url.searchParams.get("locale");
    const cookieLocale = await getLocale();
    const locale: Locale = isValidLocale(queryLocale)
      ? queryLocale
      : isValidLocale(cookieLocale)
        ? cookieLocale
        : "en";

    const [blends, makingFees] = await Promise.all([
      listUserCustomBlends(session.user.id, locale),
      getBlendMakingFees(),
    ]);

    return NextResponse.json({ locale, makingFees, blends });
  } catch (error) {
    console.error("GET /api/blends error:", error);
    return NextResponse.json(
      { error: "Unable to load saved blends." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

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

    const blend = await createUserCustomBlend(
      session.user.id,
      parsed.data,
      locale
    );

    return NextResponse.json({ blend }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNKNOWN_OR_INACTIVE_INGREDIENT") {
        return NextResponse.json(
          { error: "One or more selected ingredients are invalid or inactive." },
          { status: 400 }
        );
      }
      if (error.message.startsWith("MIN_INGREDIENT_GRAMS:")) {
        const min = error.message.split(":")[1] || "5";
        return NextResponse.json(
          { error: `Each ingredient must be at least ${min}g.` },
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

    console.error("POST /api/blends error:", error);
    return NextResponse.json(
      { error: "Unable to save custom blend right now." },
      { status: 500 }
    );
  }
}
