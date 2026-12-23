/** Mobile navigation drawer. Closes on link click, Escape, outside click and resize to desktop. */
import { $, $$ } from '../core/dom.js';

const DESKTOP_MIN_WIDTH = 900;

export function initNavigation() {
  const toggle = $('.nav-toggle');
  const nav = $('.nav');
  if (!toggle || !nav) return;

  const setOpen = open => {
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  const isOpen = () => document.body.classList.contains('nav-open');

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  $$('.nav__link', nav).forEach(link => link.addEventListener('click', () => setOpen(false)));

  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  document.addEventListener('click', e => {
    if (isOpen() && !nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });
  window.addEventListener('resize', () => { if (window.innerWidth > DESKTOP_MIN_WIDTH) setOpen(false); });
}
