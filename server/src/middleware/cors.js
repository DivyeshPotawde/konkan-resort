'use strict';

const LOCALHOST = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/** Adds CORS headers when the request comes from an allowed origin. */
function createCors(allowedOrigins) {
  return function applyCors(req, res) {
    const origin = req.headers.origin;
    if (!origin || !(allowedOrigins.includes(origin) || LOCALHOST.test(origin))) return;
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age', '600');
  };
}

module.exports = { createCors };
