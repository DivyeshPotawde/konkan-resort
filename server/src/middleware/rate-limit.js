'use strict';
const { HttpError } = require('../utils/http');

/**
 * In-memory fixed-window limiter keyed by client IP.
 * Good enough for a single process; use a shared store if you run several.
 */
function createRateLimiter({ windowMs, max }) {
  const hits = new Map();

  const sweep = setInterval(() => {
    const now = Date.now();
    for (const [key, times] of hits) {
      const recent = times.filter(t => now - t < windowMs);
      if (recent.length) hits.set(key, recent); else hits.delete(key);
    }
  }, windowMs);
  sweep.unref();

  return function rateLimit(req) {
    const key = req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const recent = (hits.get(key) || []).filter(t => now - t < windowMs);
    recent.push(now);
    hits.set(key, recent);
    if (recent.length > max) throw new HttpError(429, 'Too many requests. Please try again later.');
  };
}

module.exports = { createRateLimiter };
