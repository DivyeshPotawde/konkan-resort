/** Sticky header shadow and the back-to-top button. */
import { $ } from '../core/dom.js';

export function initHeader() {
  const header = $('.site-header');
  const toTop = $('.to-top');

  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-stuck', y > 12);
    if (toTop) toTop.classList.toggle('is-visible', y > 600);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}
