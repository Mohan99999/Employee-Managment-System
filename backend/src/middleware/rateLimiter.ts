import { rateLimiter } from 'hono-rate-limiter'

export const loginLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5, // Allow 5 login attempts per 15 minutes
  standardHeaders: 'draft-6',
  keyGenerator: (c) => c.req.header('x-forwarded-for') || 'global',
  handler: (c) => c.json({ success: false, message: 'Too many login attempts. Please try again in 15 minutes.' }, 429)
});

export const signupLimiter = rateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 3, // Max 3 signups per hour per IP
  standardHeaders: 'draft-6',
  keyGenerator: (c) => c.req.header('x-forwarded-for') || 'global',
  handler: (c) => c.json({ success: false, message: 'Too many accounts created from this IP. Please try again later.' }, 429)
});

export const generalAuthLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5,
  standardHeaders: 'draft-6',
  keyGenerator: (c) => c.req.header('x-forwarded-for') || 'global',
  handler: (c) => c.json({ success: false, message: 'Too many requests. Please try again later.' }, 429)
});
