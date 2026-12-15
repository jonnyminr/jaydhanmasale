import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  addressSchema,
  createUserAddress,
  listUserAddresses,
} from "@/server/services/address-service";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const addresses = await listUserAddresses(session.user.id);
    return NextResponse.json({ addresses });
  } catch (error) {
    console.error("List addresses error:", error);
    return NextResponse.json(
      { error: "Unable to load saved addresses." },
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
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid address fields" },
        { status: 400 }
      );
    }

    const address = await createUserAddress(session.user.id, parsed.data);
    return NextResponse.json({ address }, { status: 201 });
  } catch (error) {
    console.error("Create address error:", error);
    return NextResponse.json(
      { error: "Unable to save delivery address." },
      { status: 500 }
    );
  }
}
