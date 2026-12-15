import { neon as neonAi } from "@neon/ai-sdk-provider";
import { createRealtime, rawSql } from "@neon/realtime/server";
import { generateText } from "ai";
import { Pool } from "pg";

function extractDbName(databaseUrl: string): string {
  try {
    const parsed = new URL(databaseUrl);
    return parsed.pathname.replace(/^\//, "") || "neondb";
  } catch {
    return "neondb";
  }
}

const globalForPg = globalThis as unknown as {
  neonPgPool: Pool | undefined;
};

export function getNeonPgPool(): Pool {
  if (!globalForPg.neonPgPool) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error("DATABASE_URL is not configured.");
    }
    globalForPg.neonPgPool = new Pool({
      connectionString: databaseUrl,
      max: 5,
    });
  }
  return globalForPg.neonPgPool;
}

export function getRealtimeServer() {
  const secret = process.env.NEON_REALTIME_SECRET;
  const databaseUrl = process.env.DATABASE_URL;
  const url = process.env.NEON_REALTIME_URL;

  if (!secret || !databaseUrl || !url) {
    throw new Error("Neon Realtime env vars are not configured.");
  }

  return createRealtime({
    secret,
    url,
    db: extractDbName(databaseUrl),
    debugMode: process.env.NODE_ENV !== "production",
  });
}

export interface LiveStockRow {
  id: string;
  productId: string;
  weightGram: number;
  stock: number;
}

export async function sealCatalogStockQuery() {
  const realtime = getRealtimeServer();
  const query = rawSql<LiveStockRow>(
    `SELECT id, "productId", "weightGram", stock FROM "ProductVariant" ORDER BY id ASC LIMIT 200`
  );
  const sealed = await realtime.seal({ query });
  return {
    sealed,
    realtimeUrl: process.env.NEON_REALTIME_URL!,
  };
}

export function getNeonFunctionUrl(slug: string): string | null {
  const branchId = process.env.NEON_BRANCH_ID;
  const suffix = process.env.NEON_FUNCTION_HOST_SUFFIX;
  if (!branchId || !suffix) return null;
  const cleanSuffix = suffix.replace(/^\.+/, "");
  return `https://${branchId}-${slug}.${cleanSuffix}/`;
}

export async function invokeNeonFunction(slug = "hello") {
  const url = getNeonFunctionUrl(slug);
  if (!url) {
    throw new Error("NEON_BRANCH_ID or NEON_FUNCTION_HOST_SUFFIX is missing.");
  }

  const res = await fetch(url, {
    method: "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });

  const data = await res.json().catch(() => null);
  return {
    url,
    status: res.status,
    ok: res.ok,
    data,
  };
}

export async function checkNeonAuthService() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const jwksUrl = process.env.NEON_AUTH_JWKS_URL;
  if (!baseUrl || !jwksUrl) {
    return { configured: false, ok: false, keyCount: 0 };
  }

  const res = await fetch(jwksUrl, {
    method: "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  const jwks = (await res.json().catch(() => null)) as {
    keys?: unknown[];
  } | null;

  return {
    configured: true,
    ok: res.ok,
    baseUrl,
    jwksUrl,
    keyCount: Array.isArray(jwks?.keys) ? jwks.keys.length : 0,
  };
}

export interface AiGatewayModelSummary {
  id: string;
  name?: string;
  owned_by?: string;
  enabled?: boolean;
  unavailable_reason?: string;
  recovery_url?: string;
}

export async function listAiGatewayModels() {
  const baseUrl = process.env.NEON_AI_GATEWAY_BASE_URL;
  const token = process.env.NEON_AI_GATEWAY_TOKEN;

  if (!baseUrl || !token) {
    throw new Error("NEON_AI_GATEWAY_BASE_URL or NEON_AI_GATEWAY_TOKEN is missing.");
  }

  const res = await fetch(`${baseUrl}/v1/models`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    data?: AiGatewayModelSummary[];
  };

  const models = Array.isArray(payload.data) ? payload.data : [];
  const enabledModels = models.filter((m) => m.enabled === true);
  const firstDisabled = models.find((m) => m.enabled === false);

  return {
    ok: res.ok,
    status: res.status,
    totalModels: models.length,
    enabledModels,
    unavailableReason: firstDisabled?.unavailable_reason ?? null,
    recoveryUrl: firstDisabled?.recovery_url ?? null,
  };
}

export async function generateSpicePairingAdvice(params: {
  dishOrSpice: string;
  catalogNames: string[];
}) {
  const modelCatalog = await listAiGatewayModels();

  if (modelCatalog.enabledModels.length === 0) {
    return {
      status: "credits_required" as const,
      unavailableReason: modelCatalog.unavailableReason ?? "paid_plan_required",
      recoveryUrl: modelCatalog.recoveryUrl,
      totalCatalogModels: modelCatalog.totalModels,
      message:
        "Neon AI Gateway is connected on this branch, and models will unlock once AI Gateway credits are added on your Neon Billing page.",
    };
  }

  const preferredModel =
    modelCatalog.enabledModels.find((m) => m.id.includes("gpt-5-mini"))?.id ??
    modelCatalog.enabledModels.find((m) => m.id.includes("gemini"))?.id ??
    modelCatalog.enabledModels[0].id;

  const { text } = await generateText({
    model: neonAi(preferredModel),
    system: `You are an Indian culinary spice advisor for Jaydhan Masale. Suggest practical, concise spice pairings and tempering tips using only spices from this store catalog: ${params.catalogNames.join(", ")}. Keep answers under 120 words.`,
    prompt: params.dishOrSpice,
  });

  return {
    status: "ok" as const,
    model: preferredModel,
    advice: text,
  };
}
