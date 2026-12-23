/** Footer newsletter signup. */
import { $, isValidEmail } from '../core/dom.js';
import { postSubmission } from '../services/api.service.js';

export function initNewsletter() {
  const form = $('.newsletter');
  const note = $('.newsletter__note');
  if (!form || !note) return;
  const input = $('input', form);

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const email = input.value.trim();
    if (!isValidEmail(email)) {
      note.textContent = 'Please enter a valid email address.';
      return;
    }
    const result = await postSubmission({ type: 'newsletter', email });
    note.textContent = result.ok ? 'Subscribed. Look out for our monsoon letter.' : result.error;
    if (result.ok) form.reset();
  });
}
