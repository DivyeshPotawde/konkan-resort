/** FAQ accordion: one item open at a time. */
import { $, $$ } from '../core/dom.js';

export function initFaq() {
  const items = $$('.faq__item');
  if (!items.length) return;

  const collapse = item => {
    item.classList.remove('is-open');
    const answer = $('.faq__a', item);
    const question = $('.faq__q', item);
    if (answer) answer.style.maxHeight = null;
    if (question) question.setAttribute('aria-expanded', 'false');
  };

  items.forEach(item => {
    const question = $('.faq__q', item);
    const answer = $('.faq__a', item);
    if (!question || !answer) return;

    question.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      items.forEach(collapse);
      if (!wasOpen) {
        item.classList.add('is-open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });
}
