import RateLimiter from './RateLimiter';

const HTTP_STATUS = {
  TOO_MANY_REQUESTS: 429,
};

/** The parts of an Express-style request the middleware reads. */
export interface RateLimitRequest {
  ip?: string;
}

/** The parts of an Express-style response the middleware uses. */
export interface RateLimitResponse {
  status(code: number): { json(body: unknown): unknown };
}

export interface RateLimitMiddlewareOptions<Req extends RateLimitRequest> {
  /** Returns the key to limit by, e.g. an API key or user id. Defaults to `req.ip`. */
  keyGenerator?: (req: Req) => string;
}

export const rateLimitMiddleware = <Req extends RateLimitRequest = RateLimitRequest>(
  limiter: RateLimiter,
  options: RateLimitMiddlewareOptions<Req> = {},
) => {
  const keyGenerator = options.keyGenerator ?? ((req: Req) => req.ip || '');

  return (req: Req, res: RateLimitResponse, next: () => void): void => {
    if (!limiter.isAllowed(keyGenerator(req))) {
      res
        .status(HTTP_STATUS.TOO_MANY_REQUESTS)
        .json({ message: 'Too many requests, please try again later.' });
      return;
    }

    next();
  };
};
