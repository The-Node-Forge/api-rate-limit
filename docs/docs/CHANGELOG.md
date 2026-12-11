---
title: Changelog
description: A detailed changelog.
sidebar_position: 5
---

### v1.2.0 - 2026-12-11

- Feature: `rateLimitMiddleware(limiter, { keyGenerator })` limits by any key, such
  as an API key or user id. Defaults to `req.ip`, as before.
- Types: the middleware no longer imports types from `express`, so strict TypeScript
  projects that only use `RateLimiter` no longer fail with `TS2307` when
  `@types/express` is not installed. Express apps keep full typing; type
  `keyGenerator`'s `req` as `express.Request` to use Express fields.

### v1.1.0 - 2026-10-30

- Security: constructor throws `RangeError` on invalid `windowMs`/`maxRequests`
  instead of silently disabling limiting.
- Security: expired client keys are evicted so memory no longer grows without bound.
- Packaging: `express` is now an optional peer dependency (it was only used for
  types), which removes its transitive advisories from consumers' installs.
- Packaging: added a `types` condition to `exports`.
- Note: v1.0.8 was published to npm from outside this repository's history; v1.1.0
  supersedes it.

### v1.0.0 - 2025-02-06

- Initial release

<!-- ### v1.0.1 - YYYY-MM-DD

- Bug fix -->
