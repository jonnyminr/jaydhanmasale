import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 3,
});

export default async function hello(): Promise<Response> {
  try {
    const result = await pool.query<{ active_products: number; now: string }>(
      'SELECT COUNT(*)::int AS active_products, NOW()::text AS now FROM "Product" WHERE "isActive" = true'
    );
    const row = result.rows[0];
    return Response.json({
      ok: true,
      service: "jaydhan-neon-function",
      branch: process.env.NEON_BRANCH ?? "production",
      activeProducts: row?.active_products ?? 0,
      dbTime: row?.now ?? new Date().toISOString(),
    });
  } catch (error) {
    return Response.json(
      {
        ok: true,
        service: "jaydhan-neon-function",
        branch: process.env.NEON_BRANCH ?? "production",
        note: "Function reachable; schema pending or query error",
        detail: error instanceof Error ? error.message : "unknown",
      },
      { status: 200 }
    );
  }
}
