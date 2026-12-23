'use strict';
const { sendJson, readJsonBody } = require('../utils/http');

/** Handles POST and GET on /api/enquiries. */
function createSubmissionController({ submissions, rateLimit, requireAdmin, maxBodyBytes }) {
  return {
    async create(req, res) {
      rateLimit(req);
      const input = await readJsonBody(req, maxBodyBytes);

      // Honeypot: real visitors never see or fill the hidden "website" field.
      if (input.website) return sendJson(res, 200, { ok: true });

      const record = submissions.create(input);
      console.log(`[${record.receivedAt}] saved ${record.type} from ${record.email}`);
      sendJson(res, 201, { ok: true, id: record.id });
    },

    async list(req, res) {
      requireAdmin(req);
      const rows = submissions.findAll();
      sendJson(res, 200, { ok: true, count: rows.length, submissions: rows });
    }
  };
}

module.exports = { createSubmissionController };
