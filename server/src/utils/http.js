'use strict';

/** An error that carries an HTTP status code and a message safe to show the client. */
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY_HEADERS });
  res.end(JSON.stringify(body));
}

function sendText(res, status, text) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS });
  res.end(text);
}

/** Reads and parses a JSON request body, rejecting anything over `limitBytes`. */
function readJsonBody(req, limitBytes) {
  return new Promise((resolve, reject) => {
    const tooLarge = () => new HttpError(413, 'Request is too large.');

    // Reject early when the client declares a size over the limit.
    if (parseInt(req.headers['content-length'] || '0', 10) > limitBytes) return reject(tooLarge());

    let size = 0;
    const chunks = [];

    req.on('data', chunk => {
      size += chunk.length;
      if (size > limitBytes) {
        // Stop buffering but leave the socket open, so the 413 response can still be sent.
        req.removeAllListeners('data');
        req.removeAllListeners('end');
        req.pause();
        reject(tooLarge());
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        const data = text ? JSON.parse(text) : {};
        if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('not an object');
        resolve(data);
      } catch {
        reject(new HttpError(400, 'Request body must be a JSON object.'));
      }
    });

    req.on('error', reject);
  });
}

module.exports = { HttpError, SECURITY_HEADERS, sendJson, sendText, readJsonBody };
