const rateLimit = require('express-rate-limit');
const logger = require('../utils/logger');

// Applied to /signup and /login to slow down brute-force attempts.
const authLimiter = rateLimit({
  windowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  limit: Number(process.env.AUTH_RATE_LIMIT_MAX) || 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    logger.warn(`Rate limit exceeded on ${req.originalUrl} from ${req.ip}`);
    res.status(429).json({
      status: false,
      message: 'Too many attempts. Please wait a few minutes and try again.',
    });
  },
});

module.exports = { authLimiter };
