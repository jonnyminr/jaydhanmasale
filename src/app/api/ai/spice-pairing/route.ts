import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/server/db";
import { generateSpicePairingAdvice } from "@/server/neon";
import { checkRateLimit, extractClientIp } from "@/server/rate-limit";

const pairingSchema = z.object({
  query: z.string().trim().min(2, "Enter a dish or spice name").max(200),
});

export async function POST(request: Request) {
  try {
    const ip = extractClientIp(request.headers);
    const rate = checkRateLimit(`ai-pairing:${ip}`, 20, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many AI pairing requests. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = pairingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid query" },
        { status: 400 }
      );
    }

    const products = await db.product.findMany({
      where: { isActive: true },
      select: { name: true },
      orderBy: { name: "asc" },
    });

    const result = await generateSpicePairingAdvice({
      dishOrSpice: parsed.data.query,
      catalogNames: products.map((p) => p.name),
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Spice AI pairing error:", error);
    return NextResponse.json(
      { error: "Unable to reach Neon AI Gateway right now." },
      { status: 500 }
    );
  }
}
