import { RateLimiter, rateLimitMiddleware } from '@the-node-forge/api-rate-limit';

const limiter = new RateLimiter({ windowMs: 60_000, maxRequests: 100 });
limiter.isAllowed('user-1');
rateLimitMiddleware(limiter);
rateLimitMiddleware(limiter, {
  keyGenerator: (req: { ip?: string; userId: string }) => req.userId,
});
