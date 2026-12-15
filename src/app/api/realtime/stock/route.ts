import { NextResponse } from "next/server";
import { sealCatalogStockQuery } from "@/server/neon";

export async function POST() {
  try {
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
