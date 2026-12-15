import { NextRequest } from "next/server";

const store = new Map<string, { count: number; resetAt: number }>();

export function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

export function checkRateLimit(key: string): { allowed: boolean; remaining: number } {
  const max = Number(process.env.RATE_LIMIT_MAX || 30);
  const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS || 60000);
  const now = Date.now();

  const record = store.get(key);
  if (!record || record.resetAt < now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: max - 1 };
  }

  if (record.count >= max) {
    return { allowed: false, remaining: 0 };
  }

  record.count += 1;
  return { allowed: true, remaining: max - record.count };
}
