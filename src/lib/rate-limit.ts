import "server-only";
import { headers } from "next/headers";

const hits = new Map<string, number[]>();

/**
 * Small in-memory limiter, keyed by client address. It relies on the hosting
 * proxy setting x-forwarded-for, and resets when the server restarts.
 */
export async function allowRequest(scope: string, limit: number, windowMs: number) {
  const forwarded = (await headers()).get("x-forwarded-for");
  // The last entry is the one our own proxy added; earlier ones can be forged.
  const key = `${scope}:${forwarded?.split(",").at(-1)?.trim() ?? "unknown"}`;
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) return false;
  hits.set(key, [...recent, now]);
  return true;
}
