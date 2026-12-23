'use strict';
/**
 * Runtime configuration, read once from environment variables.
 * Every value has a working default so `npm start` runs with no setup.
 */
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..', '..', '..');

const list = value => String(value || '').split(',').map(s => s.trim()).filter(Boolean);

module.exports = Object.freeze({
  port: parseInt(process.env.PORT || '8777', 10),

  /** The static site lives at the repository root so GitHub Pages can serve it unchanged. */
  publicDir: ROOT_DIR,

  /** Submissions and the generated admin token are stored here. Git-ignored. */
  dataDir: process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT_DIR, 'server', 'data'),

  /** Cross-origin sites allowed to post to the API. Localhost is always allowed. */
  allowedOrigins: list(process.env.ALLOWED_ORIGINS || 'https://divyeshpotawde.github.io'),

  /** Bearer token for GET /api/enquiries. Generated on first run if not set. */
  adminToken: process.env.ADMIN_TOKEN || null,

  maxBodyBytes: 20 * 1024,

  rateLimit: Object.freeze({ windowMs: 10 * 60 * 1000, max: 8 })
});
