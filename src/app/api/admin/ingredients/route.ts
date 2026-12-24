import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireAdminApiSession } from "@/lib/admin-auth";
import {
  adminIngredientInputSchema,
  createAdminIngredient,
  IngredientConflictError,
  listAdminIngredients,
} from "@/server/services/admin-ingredient-service";

export async function GET() {
  try {
    const { errorResponse } = await requireAdminApiSession();
    if (errorResponse) return errorResponse;

    const ingredients = await listAdminIngredients();
    return NextResponse.json({ ingredients });
  } catch (error) {
    console.error("GET /api/admin/ingredients failed:", error);
    return NextResponse.json(
      { error: "Unable to load ingredients" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const { errorResponse } = await requireAdminApiSession();
    if (errorResponse) return errorResponse;

    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400 }
      );
    }

    const parsed = adminIngredientInputSchema.parse(rawBody);
    const ingredient = await createAdminIngredient(parsed);
    return NextResponse.json({ ingredient }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: error.issues[0]?.message ?? "Invalid ingredient fields",
          issues: error.issues,
        },
        { status: 400 }
      );
    }
    if (error instanceof IngredientConflictError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    console.error("POST /api/admin/ingredients failed:", error);
    return NextResponse.json(
      { error: "Unable to create ingredient" },
      { status: 500 }
    );
  }
}
