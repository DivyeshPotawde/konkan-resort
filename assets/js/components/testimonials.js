/** Rotating guest-review slider with dot controls. */
import { $, $$ } from '../core/dom.js';

const INTERVAL_MS = 7000;

export function initTestimonials() {
  const wrap = $('.quotes');
  if (!wrap) return;

  const items = $$('.quote', wrap);
  const nav = $('.quotes__nav', wrap);
  if (items.length < 2) return;

  let index = 0;
  let timer;

  const dots = items.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'quotes__dot' + (i === 0 ? ' is-active' : '');
    dot.setAttribute('aria-label', `Read review ${i + 1}`);
    dot.addEventListener('click', () => { go(i); restart(); });
    if (nav) nav.appendChild(dot);
    return dot;
  });

  function go(next) {
    items[index].classList.remove('is-active');
    dots[index].classList.remove('is-active');
    index = (next + items.length) % items.length;
    items[index].classList.add('is-active');
    dots[index].classList.add('is-active');
  }

  function restart() {
    clearInterval(timer);
    timer = setInterval(() => go(index + 1), INTERVAL_MS);
  }

  restart();
}
