import { headers } from "next/headers";

// Botları yakalamak için gizli honeypot alanının adı.
export const HONEYPOT_FIELD = "website";

// İnsan kullanıcı bu alanı görmez/doldurmaz; doldurulduysa istek bottur.
export function isHoneypotFilled(formData: FormData): boolean {
  const value = formData.get(HONEYPOT_FIELD);
  return typeof value === "string" && value.trim().length > 0;
}

// Basit, bellek-içi (best-effort) rate limiter. Serverless ortamda örnek
// başına çalışır; kalıcı koruma için harici bir store (ör. Upstash) gerekir.
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 5;
const buckets = new Map<string, { count: number; resetAt: number }>();

export async function isRateLimited(): Promise<boolean> {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown";

  const now = Date.now();
  // Bellek şişmesini önlemek için süresi geçmiş kayıtları ara sıra temizle.
  if (buckets.size > 5000) {
    for (const [key, entry] of buckets) {
      if (entry.resetAt < now) buckets.delete(key);
    }
  }

  const entry = buckets.get(ip);
  if (!entry || entry.resetAt < now) {
    buckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS;
}
