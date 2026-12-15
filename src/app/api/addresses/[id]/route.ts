import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  deleteUserAddress,
  setDefaultUserAddress,
} from "@/server/services/address-service";

export async function PATCH(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const address = await setDefaultUserAddress(session.user.id, params.id);
    return NextResponse.json({ address });
  } catch (error) {
    if (error instanceof Error && error.message === "ADDRESS_NOT_FOUND") {
      return NextResponse.json({ error: "Address not found" }, { status: 404 });
    }
    console.error("Set default address error:", error);
    return NextResponse.json(
      { error: "Unable to update default address." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    await deleteUserAddress(session.user.id, params.id);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "ADDRESS_NOT_FOUND") {
        return NextResponse.json(
          { error: "Address not found" },
          { status: 404 }
        );
      }
      if (error.message === "ADDRESS_IN_USE") {
        return NextResponse.json(
          {
            error:
              "This address is linked to an existing order and cannot be deleted.",
          },
          { status: 409 }
        );
      }
    }
    console.error("Delete address error:", error);
    return NextResponse.json(
      { error: "Unable to delete address." },
      { status: 500 }
    );
  }
}
