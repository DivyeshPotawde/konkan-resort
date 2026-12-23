/** Small DOM and formatting helpers shared by every component. */

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
export const isValidEmail = value => EMAIL_PATTERN.test(String(value || '').trim());

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => HTML_ESCAPES[c]);

export const formatINR = amount => '\u20B9' + Math.round(amount).toLocaleString('en-IN');
