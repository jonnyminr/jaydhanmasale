/**
 * In-memory fixed-window rate limiter for auth and sensitive API endpoints.
 * For multi-instance horizontal scaling, swap this store with Redis/Upstash.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as unknown as {
  rateLimitStore: Map<string, RateLimitEntry> | undefined;
};

const store =
  globalForRateLimit.rateLimitStore ?? new Map<string, RateLimitEntry>();

if (process.env.NODE_ENV !== "production") {
  globalForRateLimit.rateLimitStore = store;
}

const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOGIN_MAX_FAILURES = 5;

function pruneExpired(now: number) {
  if (store.size < 500) return;
  store.forEach((entry, key) => {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  });
}

function makeLoginKey(ip: string, username: string): string {
  return `login:${ip.trim()}:${username.trim().toLowerCase()}`;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkLoginRateLimit(
  ip: string,
  username: string
): RateLimitResult {
  const now = Date.now();
  pruneExpired(now);

  const key = makeLoginKey(ip, username);
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    return {
      allowed: true,
      remaining: LOGIN_MAX_FAILURES,
      retryAfterSeconds: 0,
    };
  }

  if (entry.count >= LOGIN_MAX_FAILURES) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  return {
    allowed: true,
    remaining: Math.max(0, LOGIN_MAX_FAILURES - entry.count),
    retryAfterSeconds: 0,
  };
}

export function recordLoginFailure(ip: string, username: string): void {
  const now = Date.now();
  const key = makeLoginKey(ip, username);
  const existing = store.get(key);

  if (!existing || existing.resetAt <= now) {
    store.set(key, {
      count: 1,
      resetAt: now + LOGIN_WINDOW_MS,
    });
    return;
  }

  existing.count += 1;
  store.set(key, existing);
}

export function clearLoginFailures(ip: string, username: string): void {
  store.delete(makeLoginKey(ip, username));
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  pruneExpired(now);

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: maxRequests - 1,
      retryAfterSeconds: 0,
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  store.set(key, existing);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSeconds: 0,
  };
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}
