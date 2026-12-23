/** Contact page enquiry form: validates each field, then posts to the submissions API. */
import { $, isValidEmail, escapeHtml } from '../core/dom.js';
import { postSubmission } from '../services/api.service.js';

const PHONE_PATTERN = /^[0-9+\-\s()]{8,16}$/;

const RULES = [
  { name: 'name',    test: v => v.length >= 2,                     error: 'Please tell us your name.' },
  { name: 'email',   test: v => isValidEmail(v),                   error: 'Enter a valid email address.' },
  { name: 'phone',   test: v => !v || PHONE_PATTERN.test(v),       error: 'Enter a valid phone number.' },
  { name: 'message', test: v => v.length >= 10,                    error: 'A little more detail helps us help you.' }
];

function setFieldError(input, text) {
  const holder = input.closest('.field');
  const slot = holder && $('.field__error', holder);
  if (slot) slot.textContent = text || '';
  input.style.borderColor = text ? 'var(--coral)' : '';
  input.setAttribute('aria-invalid', text ? 'true' : 'false');
}

function validate(form) {
  let valid = true;
  RULES.forEach(rule => {
    const input = $(`[name="${rule.name}"]`, form);
    if (!input) return;
    const ok = rule.test(input.value.trim());
    setFieldError(input, ok ? '' : rule.error);
    if (!ok) valid = false;
  });
  return valid;
}

export function initEnquiryForm() {
  const form = $('[data-enquiry-form]');
  if (!form) return;

  const status = $('[data-enquiry-msg]', form);
  const submit = $('button[type="submit"]', form);

  const show = (html, isError) => {
    if (!status) return;
    status.innerHTML = html;
    status.classList.add('is-visible');
    status.classList.toggle('is-error', !!isError);
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validate(form)) return show('Please correct the highlighted fields.', true);

    const payload = { type: 'enquiry' };
    new FormData(form).forEach((value, key) => { payload[key] = value; });
    const firstName = String(payload.name || '').trim().split(' ')[0];

    if (submit) submit.disabled = true;
    const result = await postSubmission(payload);
    if (submit) submit.disabled = false;

    if (result.ok) {
      show(`<strong>Thank you, ${escapeHtml(firstName)}.</strong><br>` +
        'Your enquiry has been received. Our reservations desk replies within 4 hours, 9 am to 8 pm IST.');
      form.reset();
    } else {
      show(escapeHtml(result.error), true);
    }
  });
}
