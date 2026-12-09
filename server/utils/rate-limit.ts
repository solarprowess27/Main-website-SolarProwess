import { createHash } from 'node:crypto';

interface RateLimitBucket {
  timestamps: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const MAX_TRACKED_KEYS = 2000;

/**
 * Best-effort sliding-window limiter for warm serverless instances.
 * State resets on cold starts; pair with platform WAF/Firewall or distributed store for strict global limits.
 */
export class SlidingWindowRateLimiter {
  private readonly buckets = new Map<string, RateLimitBucket>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  private pruneOldestIfNeeded(now: number) {
    if (this.buckets.size < MAX_TRACKED_KEYS) {
      return;
    }
    const cutoff = now - this.windowMs;
    for (const [key, bucket] of this.buckets.entries()) {
      const active = bucket.timestamps.filter((t) => t > cutoff);
      if (active.length === 0) {
        this.buckets.delete(key);
      } else {
        bucket.timestamps = active;
      }
    }
    if (this.buckets.size >= MAX_TRACKED_KEYS) {
      const oldestKey = this.buckets.keys().next().value;
      if (oldestKey !== undefined) {
        this.buckets.delete(oldestKey);
      }
    }
  }

  check(rawKey: string, now = Date.now()): RateLimitResult {
    this.pruneOldestIfNeeded(now);
    const cutoff = now - this.windowMs;
    const bucket = this.buckets.get(rawKey) ?? { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

    if (bucket.timestamps.length >= this.maxRequests) {
      const oldest = bucket.timestamps[0] ?? now;
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((oldest + this.windowMs - now) / 1000),
      );
      this.buckets.set(rawKey, bucket);
      return { allowed: false, retryAfterSeconds };
    }

    bucket.timestamps.push(now);
    this.buckets.set(rawKey, bucket);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  reset() {
    this.buckets.clear();
  }
}

export function hashRateLimitKey(prefix: string, rawValue: string): string {
  const digest = createHash('sha256').update(rawValue).digest('hex').slice(0, 24);
  return `${prefix}:${digest}`;
}

export const ipSubmissionLimiter = new SlidingWindowRateLimiter(12, 60_000);
export const identitySubmissionLimiter = new SlidingWindowRateLimiter(6, 10 * 60_000);
