'use strict';
const fs = require('fs');
const path = require('path');
const { SECURITY_HEADERS } = require('../utils/http');

const VIEW = path.join(__dirname, '..', 'views', 'admin.html');

/** Serves the submissions dashboard. The page itself is public; its data needs the admin token. */
function createAdminController() {
  return {
    async show(req, res) {
      const html = await fs.promises.readFile(VIEW);
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex',
        ...SECURITY_HEADERS
      });
      res.end(html);
    }
  };
}

module.exports = { createAdminController };
