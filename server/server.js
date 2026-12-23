/* Konkan Resort — tiny backend. Node built-ins only, no npm install needed.
 *
 *   node server/server.js
 *
 * POST /api/enquiries   { type: "enquiry"|"newsletter", name, email, ... }  -> saved
 * GET  /api/enquiries   needs  Authorization: Bearer <ADMIN_TOKEN>           -> list
 * Everything else is served as static files from the project root.
 *
 * Data is appended to server/data/submissions.jsonl (one JSON object per line).
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = parseInt(process.env.PORT || '8777', 10);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'submissions.jsonl');
const TOKEN_FILE = path.join(DATA_DIR, 'admin-token.txt');
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://divyeshpotawde.github.io').split(',');
const MAX_BODY = 20 * 1024;

fs.mkdirSync(DATA_DIR, { recursive: true });

// Admin token: env var, else a random one generated once and stored locally.
let ADMIN_TOKEN = process.env.ADMIN_TOKEN;
if (!ADMIN_TOKEN) {
  if (fs.existsSync(TOKEN_FILE)) ADMIN_TOKEN = fs.readFileSync(TOKEN_FILE, 'utf8').trim();
  else { ADMIN_TOKEN = crypto.randomBytes(18).toString('hex'); fs.writeFileSync(TOKEN_FILE, ADMIN_TOKEN); }
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.md': 'text/plain; charset=utf-8' };

// Very small per-IP rate limit: 8 submissions per 10 minutes.
const hits = new Map();
function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter(t => now - t < win);
  list.push(now); hits.set(ip, list);
  return list.length > 8;
}

const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const emailOk = e => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e);

function send(res, code, body, extra) {
  res.writeHead(code, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff' }, extra));
  res.end(JSON.stringify(body));
}

function cors(req, res) {
  const origin = req.headers.origin;
  if (origin && (ALLOWED_ORIGINS.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > MAX_BODY) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handleApi(req, res) {
  cors(req, res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }

  if (req.method === 'POST') {
    const ip = req.socket.remoteAddress || 'unknown';
    if (limited(ip)) return send(res, 429, { ok: false, error: 'Too many requests. Please try again later.' });
    let data;
    try { data = JSON.parse(await readBody(req)); } catch { return send(res, 400, { ok: false, error: 'Invalid request.' }); }

    if (clean(data.website, 100)) return send(res, 200, { ok: true }); // honeypot: silently drop bots

    const type = data.type === 'newsletter' ? 'newsletter' : 'enquiry';
    const rec = { id: crypto.randomUUID(), receivedAt: new Date().toISOString(), type,
      email: clean(data.email, 120) };
    if (!emailOk(rec.email)) return send(res, 422, { ok: false, error: 'A valid email address is required.' });

    if (type === 'enquiry') {
      Object.assign(rec, {
        name: clean(data.name, 80), phone: clean(data.phone, 24), guests: clean(data.guests, 30),
        arrival: clean(data.arrival, 12), nights: clean(data.nights, 20),
        interest: clean(data.interest, 60), message: clean(data.message, 2000)
      });
      if (rec.name.length < 2) return send(res, 422, { ok: false, error: 'Please tell us your name.' });
      if (rec.message.length < 10) return send(res, 422, { ok: false, error: 'Please add a little more detail.' });
    }
    fs.appendFileSync(DATA_FILE, JSON.stringify(rec) + '\n');
    console.log(`[${rec.receivedAt}] saved ${type} from ${rec.email}`);
    return send(res, 201, { ok: true, id: rec.id });
  }

  if (req.method === 'GET') {
    const auth = req.headers.authorization || '';
    const given = Buffer.from(auth.replace(/^Bearer\s+/i, ''));
    const real = Buffer.from(ADMIN_TOKEN);
    if (given.length !== real.length || !crypto.timingSafeEqual(given, real)) return send(res, 401, { ok: false, error: 'Unauthorized' });
    const rows = fs.existsSync(DATA_FILE)
      ? fs.readFileSync(DATA_FILE, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).reverse() : [];
    return send(res, 200, { ok: true, count: rows.length, submissions: rows });
  }
  send(res, 405, { ok: false, error: 'Method not allowed' });
}

function serveStatic(req, res) {
  let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (rel === '/') rel = '/index.html';
  const file = path.resolve(ROOT, '.' + rel);
  // block path traversal and never expose server code, data or git internals
  if (!file.startsWith(ROOT + path.sep) || file.startsWith(path.join(ROOT, 'server') + path.sep) ||
      /[\\/]\.(git|github)([\\/]|$)/.test(file)) { res.writeHead(404); return res.end('Not found'); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  });
}

http.createServer((req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  if (p === '/api/enquiries') return handleApi(req, res).catch(() => send(res, 500, { ok: false, error: 'Server error' }));
  serveStatic(req, res);
}).listen(PORT, () => {
  console.log(`Konkan Resort running at http://localhost:${PORT}`);
  console.log(`Submissions saved to ${DATA_FILE}`);
  console.log(`View them: http://localhost:${PORT}/admin.html  (token in server/data/admin-token.txt)`);
});
