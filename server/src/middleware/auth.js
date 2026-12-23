'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { HttpError } = require('../utils/http');

/**
 * Returns the admin token from config, or from <dataDir>/admin-token.txt.
 * Generates and stores a random token the first time the server runs.
 */
function resolveAdminToken({ adminToken, dataDir }) {
  if (adminToken) return adminToken;
  const file = path.join(dataDir, 'admin-token.txt');
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8').trim();
  const token = crypto.randomBytes(18).toString('hex');
  fs.writeFileSync(file, token, { mode: 0o600 });
  return token;
}

/** Throws 401 unless the request carries `Authorization: Bearer <token>`. */
function createAdminGuard(token) {
  const expected = Buffer.from(token);
  return function requireAdmin(req) {
    const header = req.headers.authorization || '';
    const given = Buffer.from(header.replace(/^Bearer\s+/i, ''));
    if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
      throw new HttpError(401, 'Unauthorized');
    }
  };
}

module.exports = { resolveAdminToken, createAdminGuard };
