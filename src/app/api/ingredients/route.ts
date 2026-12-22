import { NextResponse } from "next/server";
import { getLocale } from "next-intl/server";
import { isValidLocale, type Locale } from "@/i18n/request";
import {
  getBlendMakingFees,
  listActiveIngredients,
} from "@/server/services/blend-service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const queryLocale = url.searchParams.get("locale");
    const cookieLocale = await getLocale();

    const locale: Locale = isValidLocale(queryLocale)
      ? queryLocale
      : isValidLocale(cookieLocale)
        ? cookieLocale
        : "en";

    const [ingredients, makingFees] = await Promise.all([
      listActiveIngredients(locale),
      getBlendMakingFees(),
    ]);

    return NextResponse.json({
      locale,
      makingFees,
      ingredients,
    });
  } catch (error) {
    console.error("GET /api/ingredients error:", error);
    return NextResponse.json(
      { error: "Unable to load custom blend ingredients." },
      { status: 500 }
    );
  }
}
