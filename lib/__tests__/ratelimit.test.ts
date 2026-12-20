import { describe, it, expect, vi, beforeAll } from 'vitest';

// Simulate a configured-but-unreachable Upstash database (e.g. deleted, DNS failure).
vi.mock('@upstash/redis', () => ({ Redis: class {} }));
vi.mock('@upstash/ratelimit', () => {
    class Ratelimit {
        static slidingWindow() { return {}; }
        async limit() { throw new TypeError('fetch failed'); }
    }
    return { Ratelimit };
});

let rateLimit: typeof import('../ratelimit').rateLimit;

beforeAll(async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://unreachable.upstash.io');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'test-token');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    ({ rateLimit } = await import('../ratelimit'));
});

describe('rateLimit when Upstash is unreachable', () => {
    it('falls back to the in-memory limiter instead of throwing', async () => {
        await expect(rateLimit('ip-a', { limit: 2, windowMs: 60_000 })).resolves.toEqual({ success: true, remaining: 1 });
    });

    it('still enforces the limit in fallback mode', async () => {
        const opts = { limit: 2, windowMs: 60_000 };
        await rateLimit('ip-b', opts);
        await rateLimit('ip-b', opts);
        await expect(rateLimit('ip-b', opts)).resolves.toEqual({ success: false, remaining: 0 });
    });
});
