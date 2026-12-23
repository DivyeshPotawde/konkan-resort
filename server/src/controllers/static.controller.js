'use strict';
/**
 * Serves the public website. Only known file types are served, and server code,
 * data, dependencies and dot-folders (.git, .github) can never be requested.
 */
const fs = require('fs');
const path = require('path');
const { HttpError, SECURITY_HEADERS } = require('../utils/http');

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
});

const BLOCKED_TOP_LEVEL = new Set(['server', 'node_modules']);

function createStaticController({ publicDir }) {
  function resolve(pathname) {
    let decoded;
    try { decoded = decodeURIComponent(pathname); } catch { throw new HttpError(400, 'Bad request'); }
    if (decoded === '/') decoded = '/index.html';

    const file = path.resolve(publicDir, '.' + decoded);
    const relative = path.relative(publicDir, file);
    const segments = relative.split(path.sep);

    const outside = relative.startsWith('..') || path.isAbsolute(relative);
    const hidden = segments.some(s => s.startsWith('.'));
    const blocked = BLOCKED_TOP_LEVEL.has(segments[0]);
    const type = MIME_TYPES[path.extname(file).toLowerCase()];

    if (outside || hidden || blocked || !type) throw new HttpError(404, 'Not found');
    return { file, type };
  }

  return {
    async serve(req, res, pathname) {
      const { file, type } = resolve(pathname);
      const stat = await fs.promises.stat(file).catch(() => null);
      if (!stat || !stat.isFile()) throw new HttpError(404, 'Not found');

      res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size, ...SECURITY_HEADERS });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(file).pipe(res);
    }
  };
}

module.exports = { createStaticController };
