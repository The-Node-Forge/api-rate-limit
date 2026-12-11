import express, { type Request } from 'express';
import { RateLimiter, rateLimitMiddleware } from '@the-node-forge/api-rate-limit';

const app = express();
const limiter = new RateLimiter({ windowMs: 60_000, maxRequests: 100 });

app.use(rateLimitMiddleware(limiter));
app.get(
  '/api',
  rateLimitMiddleware(limiter, {
    keyGenerator: (req: Request) => req.get('x-api-key') ?? req.ip ?? '',
  }),
  (_req, res) => {
    res.json({ ok: true });
  },
);
