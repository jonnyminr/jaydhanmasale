import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { sealCatalogStockQuery } from "@/server/neon";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const payload = await sealCatalogStockQuery();
    return NextResponse.json(payload, { status: 200 });
  } catch (error) {
    console.error("Neon Realtime seal error:", error);
    return NextResponse.json(
      { error: "Unable to seal live stock query." },
      { status: 500 }
    );
  }
}
