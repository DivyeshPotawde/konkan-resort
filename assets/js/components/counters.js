/** Counts `[data-count]` numbers up from zero when they scroll into view. */
import { $$ } from '../core/dom.js';

const DURATION_MS = 1600;

function animate(el) {
  const target = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const decimals = (el.dataset.count.split('.')[1] || '').length;
  const start = performance.now();

  const step = now => {
    const progress = Math.min((now - start) / DURATION_MS, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = (target * eased).toFixed(decimals) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function initCounters() {
  const numbers = $$('[data-count]');
  if (!numbers.length) return;

  if (!('IntersectionObserver' in window)) {
    numbers.forEach(n => { n.textContent = n.dataset.count + (n.dataset.suffix || ''); });
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      animate(entry.target);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  numbers.forEach(n => observer.observe(n));
}
