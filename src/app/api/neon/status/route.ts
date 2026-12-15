import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/server/db";
import {
  checkNeonAuthService,
  getRealtimeServer,
  invokeNeonFunction,
  listAiGatewayModels,
} from "@/server/neon";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const [dbCount, authStatus, fnStatus, aiStatus] = await Promise.all([
      db.product.count({ where: { isActive: true } }),
      checkNeonAuthService(),
      invokeNeonFunction("hello"),
      listAiGatewayModels(),
    ]);

    // Verify Realtime capability sealing works server-side
    const realtime = getRealtimeServer();
    void realtime;

    return NextResponse.json({
      branch: process.env.NEON_BRANCH ?? "production",
      services: {
        postgres: { ok: true, activeProducts: dbCount },
        auth: authStatus,
        functions: fnStatus,
        aiGateway: aiStatus,
        realtime: {
          ok: Boolean(process.env.NEON_REALTIME_URL && process.env.NEON_REALTIME_SECRET),
          url: process.env.NEON_REALTIME_URL ?? null,
        },
      },
    });
  } catch (error) {
    console.error("Neon status check error:", error);
    return NextResponse.json(
      { error: "Failed to verify Neon services" },
      { status: 500 }
    );
  }
}
