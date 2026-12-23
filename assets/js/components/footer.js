/** Keeps the copyright year current. */
import { $$ } from '../core/dom.js';

export function initFooter() {
  const year = String(new Date().getFullYear());
  $$('[data-year]').forEach(el => { el.textContent = year; });
}
