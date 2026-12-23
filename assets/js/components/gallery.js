/** Gallery category filter and a keyboard-navigable lightbox. */
import { $, $$ } from '../core/dom.js';

function initFilters(shots) {
  const filters = $$('[data-filter]');
  filters.forEach(button => {
    button.addEventListener('click', () => {
      const key = button.dataset.filter;
      filters.forEach(b => b.classList.toggle('is-active', b === button));
      shots.forEach(shot => {
        const match = key === 'all' || (shot.dataset.cat || '').split(' ').includes(key);
        shot.classList.toggle('is-hidden', !match);
      });
    });
  });
}

function initLightbox(shots) {
  const box = $('.lightbox');
  if (!box) return;

  const image = $('.lightbox__img', box);
  const caption = $('.lightbox__cap', box);
  let current = 0;

  const visible = () => shots.filter(s => !s.classList.contains('is-hidden'));

  function render() {
    const list = visible();
    if (!list.length) return;
    current = (current + list.length) % list.length;
    const source = $('img', list[current]);
    image.src = source.dataset.full || source.src;
    image.alt = source.alt;
    caption.textContent = `${source.alt}  \u00B7  ${current + 1} / ${list.length}`;
  }

  const open = shot => {
    current = visible().indexOf(shot);
    render();
    box.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    box.classList.remove('is-open');
    document.body.style.overflow = '';
  };
  const move = step => { current += step; render(); };

  shots.forEach(shot => shot.addEventListener('click', () => open(shot)));
  $('.lightbox__close', box).addEventListener('click', close);
  $('.lightbox__btn--prev', box).addEventListener('click', () => move(-1));
  $('.lightbox__btn--next', box).addEventListener('click', () => move(1));
  box.addEventListener('click', e => { if (e.target === box) close(); });

  document.addEventListener('keydown', e => {
    if (!box.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
  });
}

export function initGallery() {
  const shots = $$('.shot');
  if (!shots.length) return;
  initFilters(shots);
  initLightbox(shots);
}
