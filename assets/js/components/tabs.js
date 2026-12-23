/** Tab groups: `[data-tabs]` containing `.tab[data-panel]` buttons and `.tab-panel` sections. */
import { $$ } from '../core/dom.js';

export function initTabs() {
  $$('[data-tabs]').forEach(group => {
    const tabs = $$('.tab', group);
    const panels = $$('.tab-panel', group);
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        panels.forEach(p => p.classList.toggle('is-active', p.id === tab.dataset.panel));
      });
    });
  });
}
