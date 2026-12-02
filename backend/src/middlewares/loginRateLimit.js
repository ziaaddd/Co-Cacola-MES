const { ipKeyGenerator, rateLimit } = require('express-rate-limit');

// When Next.js calls this API server-side, req.ip is the Next.js server's IP.
// The per-account key still protects individual users; Next.js should forward
// the real client IP in X-Forwarded-For when it can.
function createLoginRateLimiter({ limit, windowMs, keyType, skipInTest = true }) {
  if (keyType !== 'account' && keyType !== 'ip') {
    throw new TypeError("keyType must be either 'account' or 'ip'");
  }

  return rateLimit({
    windowMs,
    limit,
    keyGenerator(req) {
      const ip = ipKeyGenerator(req.ip);
      if (keyType === 'ip') return ip;

      const email =
        typeof req.body?.email === 'string'
          ? req.body.email.trim().toLowerCase()
          : 'no-email';
      return `${ip}|${email}`;
    },
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => skipInTest && process.env.NODE_ENV === 'test',
    handler: (req, res) => {
      const resetTime = req.rateLimit?.resetTime;
      const retryAfterSeconds =
        resetTime instanceof Date && Number.isFinite(resetTime.getTime())
          ? Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
          : Math.max(1, Math.ceil(windowMs / 1000));

      return res.status(429).json({
        success: false,
        message: 'Too many login attempts, try again later',
        retryAfterSeconds
      });
    }
  });
}

const perAccountLimiter = createLoginRateLimiter({
  limit: 10,
  windowMs: 15 * 60 * 1000,
  keyType: 'account'
});
const perIpLimiter = createLoginRateLimiter({
  limit: 100,
  windowMs: 15 * 60 * 1000,
  keyType: 'ip'
});

const loginLimiters = [perAccountLimiter, perIpLimiter];

module.exports = { createLoginRateLimiter, loginLimiters };
