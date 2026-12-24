import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireAdminApiSession } from "@/lib/admin-auth";
import {
  BlendOrderTransitionError,
  updateAdminBlendOrder,
  updateBlendOrderActionSchema,
} from "@/server/services/admin-blend-service";

export async function PATCH(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const { errorResponse } = await requireAdminApiSession();
    if (errorResponse) return errorResponse;

    const orderId = context.params.id?.trim();
    if (!orderId) {
      return NextResponse.json({ error: "Missing order id" }, { status: 400 });
    }

    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400 }
      );
    }

    const parsed = updateBlendOrderActionSchema.parse(rawBody);
    const result = await updateAdminBlendOrder(orderId, parsed);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: error.issues[0]?.message ?? "Invalid blend order update",
          issues: error.issues,
        },
        { status: 400 }
      );
    }
    if (error instanceof BlendOrderTransitionError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    console.error("PATCH /api/admin/blends/orders/[id] failed:", error);
    return NextResponse.json(
      { error: "Unable to update blend order" },
      { status: 500 }
    );
  }
}
