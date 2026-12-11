import { TRPCError } from "@trpc/server";
import type { TrpcContext } from "../_core/context";
type Window = { count: number; resetAt: number };
type RateLimitOptions = { limit: number; windowMs: number };
/** Conservative process-local demo limiter. Unknown proxies share one socket-IP quota. */
export class MemoryRateLimiter {
  private readonly buckets = new Map<string, Window>();
  private readonly maxBuckets = 5000;
  private lastPrune = 0;
  check(
    key: string,
    { limit, windowMs }: RateLimitOptions,
    now = Date.now()
  ): boolean {
    if (now - this.lastPrune > 60000 || this.buckets.size >= this.maxBuckets) {
      for (const [stored, bucket] of this.buckets)
        if (bucket.resetAt <= now) this.buckets.delete(stored);
      this.lastPrune = now;
    }
    const bucket = this.buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      if (!bucket && this.buckets.size >= this.maxBuckets) return false;
      this.buckets.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (bucket.count >= limit) return false;
    bucket.count += 1;
    return true;
  }
  clear() {
    this.buckets.clear();
  }
}
export const sensitiveRateLimiter = new MemoryRateLimiter();
export function clientIp(ctx: TrpcContext): string {
  // Never accept untrusted X-Forwarded-For. A future gateway deployment must explicitly
  // authenticate its client-address header before replacing this conservative policy.
  return ctx.req.socket?.remoteAddress || "unknown";
}
export function enforceSensitiveRateLimit(
  ctx: TrpcContext,
  scope: string,
  options: RateLimitOptions
): void {
  const keys = [`${scope}:ip:${clientIp(ctx)}`];
  if (ctx.user) keys.push(`${scope}:user:${ctx.user.id}`);
  if (keys.some(key => !sensitiveRateLimiter.check(key, options)))
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "RATE_LIMITED: please wait before trying again",
    });
}
