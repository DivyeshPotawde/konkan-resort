'use strict';
/**
 * Submission model: validation rules plus persistence.
 * Records are appended to a JSON Lines file, one object per line, newest last.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { HttpError } = require('../utils/http');

const TYPES = Object.freeze({ ENQUIRY: 'enquiry', NEWSLETTER: 'newsletter' });
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

/** Trims, strips control characters and caps the length of any input value. */
const clean = (value, max) =>
  String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

/** Turns raw request input into a stored record, or throws a 422 with a readable message. */
function build(input) {
  const type = input.type === TYPES.NEWSLETTER ? TYPES.NEWSLETTER : TYPES.ENQUIRY;
  const record = {
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
    type,
    email: clean(input.email, 120)
  };

  if (!EMAIL_PATTERN.test(record.email)) throw new HttpError(422, 'A valid email address is required.');

  if (type === TYPES.ENQUIRY) {
    Object.assign(record, {
      name: clean(input.name, 80),
      phone: clean(input.phone, 24),
      guests: clean(input.guests, 30),
      arrival: clean(input.arrival, 12),
      nights: clean(input.nights, 20),
      interest: clean(input.interest, 60),
      message: clean(input.message, 2000)
    });
    if (record.name.length < 2) throw new HttpError(422, 'Please tell us your name.');
    if (record.message.length < 10) throw new HttpError(422, 'Please add a little more detail to your message.');
  }

  return record;
}

class SubmissionModel {
  constructor(dataDir) {
    this.file = path.join(dataDir, 'submissions.jsonl');
  }

  create(input) {
    const record = build(input);
    fs.appendFileSync(this.file, JSON.stringify(record) + '\n');
    return record;
  }

  /** All records, newest first. Lines that fail to parse are skipped rather than crashing the list. */
  findAll() {
    if (!fs.existsSync(this.file)) return [];
    return fs.readFileSync(this.file, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map(line => { try { return JSON.parse(line); } catch { return null; } })
      .filter(Boolean)
      .reverse();
  }
}

module.exports = { SubmissionModel, TYPES };
