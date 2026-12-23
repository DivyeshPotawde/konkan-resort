/** Home page hero slideshow with generated dot controls. Pauses while the tab is hidden. */
import { $, $$ } from '../core/dom.js';

const INTERVAL_MS = 6500;

export function initHeroSlider() {
  const slides = $$('.hero__slide');
  if (slides.length < 2) return;

  const dotWrap = $('.hero__dots');
  let index = 0;
  let timer = null;

  const dots = slides.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'hero__dot' + (i === 0 ? ' is-active' : '');
    dot.setAttribute('aria-label', `View slide ${i + 1}`);
    dot.addEventListener('click', () => { go(i); restart(); });
    if (dotWrap) dotWrap.appendChild(dot);
    return dot;
  });

  function go(next) {
    slides[index].classList.remove('is-active');
    dots[index].classList.remove('is-active');
    index = (next + slides.length) % slides.length;
    slides[index].classList.add('is-active');
    dots[index].classList.add('is-active');
  }

  function restart() {
    clearInterval(timer);
    timer = setInterval(() => go(index + 1), INTERVAL_MS);
  }

  restart();
  document.addEventListener('visibilitychange', () => (document.hidden ? clearInterval(timer) : restart()));
}
