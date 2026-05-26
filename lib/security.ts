import { NextRequest } from "next/server";

type RateEntry = { count: number; resetAt: number };

const buckets = new Map<string, RateEntry>();

export function clientIp(request: NextRequest) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

export function rateLimit(request: NextRequest, limit = 80, windowMs = 60_000) {
  const key = `${clientIp(request)}:${request.nextUrl.pathname}`;
  const now = Date.now();
  const current = buckets.get(key);

  if (!current || current.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }

  current.count += 1;
  buckets.set(key, current);

  return { ok: current.count <= limit, remaining: Math.max(0, limit - current.count) };
}

export function sanitizeInput<T>(value: T): T {
  if (typeof value === "string") {
    return value.trim().replace(/[<>]/g, "") as T;
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeInput(item)) as T;
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, sanitizeInput(item)])
    ) as T;
  }

  return value;
}
