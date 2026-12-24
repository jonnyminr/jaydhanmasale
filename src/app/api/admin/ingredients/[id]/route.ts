import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireAdminApiSession } from "@/lib/admin-auth";
import {
  adminIngredientInputSchema,
  adminIngredientToggleSchema,
  deleteAdminIngredient,
  IngredientConflictError,
  toggleAdminIngredientActive,
  updateAdminIngredient,
} from "@/server/services/admin-ingredient-service";

export async function PATCH(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const { errorResponse } = await requireAdminApiSession();
    if (errorResponse) return errorResponse;

    const id = context.params.id?.trim();
    if (!id) {
      return NextResponse.json({ error: "Missing ingredient id" }, { status: 400 });
    }

    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400 }
      );
    }

    const keys = Object.keys(rawBody);
    if (keys.length === 1 && keys[0] === "isActive") {
      const { isActive } = adminIngredientToggleSchema.parse(rawBody);
      const ingredient = await toggleAdminIngredientActive(id, isActive);
      return NextResponse.json({ ingredient });
    }

    const parsed = adminIngredientInputSchema.parse(rawBody);
    const ingredient = await updateAdminIngredient(id, parsed);
    return NextResponse.json({ ingredient });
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
    console.error("PATCH /api/admin/ingredients/[id] failed:", error);
    return NextResponse.json(
      { error: "Unable to update ingredient" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: { id: string } }
) {
  try {
    const { errorResponse } = await requireAdminApiSession();
    if (errorResponse) return errorResponse;

    const id = context.params.id?.trim();
    if (!id) {
      return NextResponse.json({ error: "Missing ingredient id" }, { status: 400 });
    }

    await deleteAdminIngredient(id);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    if (error instanceof IngredientConflictError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    console.error("DELETE /api/admin/ingredients/[id] failed:", error);
    return NextResponse.json(
      { error: "Unable to delete ingredient" },
      { status: 500 }
    );
  }
}
