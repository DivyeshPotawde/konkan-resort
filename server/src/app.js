'use strict';
/**
 * Wires models, middleware, controllers and routes into a Node HTTP server.
 * No framework: the router is an exact-match table, which is all this app needs.
 */
const fs = require('fs');
const http = require('http');

const { SubmissionModel } = require('./models/submission.model');
const { createCors } = require('./middleware/cors');
const { createRateLimiter } = require('./middleware/rate-limit');
const { resolveAdminToken, createAdminGuard } = require('./middleware/auth');
const { createSubmissionController } = require('./controllers/submission.controller');
const { createAdminController } = require('./controllers/admin.controller');
const { createStaticController } = require('./controllers/static.controller');
const { buildRoutes } = require('./routes');
const { HttpError, sendJson, sendText } = require('./utils/http');

function createApp(config) {
  fs.mkdirSync(config.dataDir, { recursive: true });

  const submissions = new SubmissionModel(config.dataDir);
  const applyCors = createCors(config.allowedOrigins);
  const requireAdmin = createAdminGuard(resolveAdminToken(config));

  const controllers = {
    submission: createSubmissionController({
      submissions,
      rateLimit: createRateLimiter(config.rateLimit),
      requireAdmin,
      maxBodyBytes: config.maxBodyBytes
    }),
    admin: createAdminController()
  };
  const staticFiles = createStaticController(config);
  const routes = buildRoutes(controllers);

  async function handle(req, res, pathname) {
    const isApi = pathname.startsWith('/api/');

    if (isApi) {
      applyCors(req, res);
      if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    }

    const route = routes.find(r => r.path === pathname && r.method === req.method);
    if (route) return route.handler(req, res);

    if (routes.some(r => r.path === pathname)) throw new HttpError(405, 'Method not allowed');
    if (isApi) throw new HttpError(404, 'Not found');
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Method not allowed');

    return staticFiles.serve(req, res, pathname);
  }

  return http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    try {
      await handle(req, res, pathname);
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      if (status === 500) console.error(error);
      if (res.headersSent) return res.end();

      // The rest of an oversized body was never read, so close the connection once we have answered.
      if (status === 413) {
        res.setHeader('Connection', 'close');
        res.on('finish', () => req.destroy());
      }

      const message = status === 500 ? 'Server error' : error.message;
      if (pathname.startsWith('/api/')) sendJson(res, status, { ok: false, error: message });
      else sendText(res, status, message);
    }
  });
}

module.exports = { createApp };
