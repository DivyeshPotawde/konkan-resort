/** Talks to the submissions API in /server. Always resolves to { ok, error? }. */
import { API_BASE_URL, CONTACT_PHONE } from '../config.js';

const ENDPOINT = '/api/enquiries';

function resolveBaseUrl() {
  if (typeof API_BASE_URL === 'string') return API_BASE_URL.replace(/\/$/, '');
  return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? '' : null;
}

export async function postSubmission(payload) {
  const base = resolveBaseUrl();
  if (base === null) {
    return {
      ok: false,
      error: 'This hosted demo has no server attached, so nothing was saved. ' +
        `Run the project locally with "npm start" to try the working forms, or call ${CONTACT_PHONE}.`
    };
  }

  try {
    const response = await fetch(base + ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const body = await response.json().catch(() => ({}));
    if (response.ok && body.ok) return { ok: true, id: body.id };
    return { ok: false, error: body.error || 'Something went wrong. Please try again.' };
  } catch {
    return { ok: false, error: `Could not reach the server. Please try again, or call ${CONTACT_PHONE}.` };
  }
}
