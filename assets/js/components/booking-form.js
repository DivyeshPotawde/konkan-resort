/**
 * Availability form. Keeps departure after arrival and shows a price estimate.
 * Purely client-side: nothing is reserved.
 */
import { $, $$, formatINR } from '../core/dom.js';
import { ROOMS, DEFAULT_ROOM, TAX_RATE, GUESTS_PER_ROOM } from '../data/rooms.js';
import { CONTACT_PHONE } from '../config.js';

const DAY_MS = 86400000;

const pad = n => String(n).padStart(2, '0');
const toISODate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDate = str => {
  if (!str) return null;
  const d = new Date(str + 'T00:00:00');
  return isNaN(d) ? null : d;
};
const addDays = (date, days) => { const d = new Date(date); d.setDate(d.getDate() + days); return d; };
const formatDay = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function quote({ checkIn, checkOut, guests, roomKey }) {
  const room = ROOMS[roomKey] || ROOMS[DEFAULT_ROOM];
  const nights = Math.round((checkOut - checkIn) / DAY_MS);
  const rooms = Math.max(1, Math.ceil(guests / GUESTS_PER_ROOM));
  const subtotal = room.rate * nights * rooms;
  const taxes = Math.round(subtotal * TAX_RATE);
  return { room, nights, rooms, subtotal, taxes, total: subtotal + taxes };
}

function bindForm(form) {
  const checkInEl = $('[name="checkin"]', form);
  const checkOutEl = $('[name="checkout"]', form);
  const message = $('[data-booking-msg]', form);
  const today = new Date();

  if (checkInEl) {
    checkInEl.min = toISODate(today);
    if (!checkInEl.value) checkInEl.value = toISODate(today);
  }
  if (checkOutEl) {
    checkOutEl.min = toISODate(addDays(today, 1));
    if (!checkOutEl.value) checkOutEl.value = toISODate(addDays(today, 1));
  }

  if (checkInEl && checkOutEl) {
    checkInEl.addEventListener('change', () => {
      const checkIn = parseDate(checkInEl.value);
      if (!checkIn) return;
      const earliestOut = addDays(checkIn, 1);
      checkOutEl.min = toISODate(earliestOut);
      if (parseDate(checkOutEl.value) <= checkIn) checkOutEl.value = toISODate(earliestOut);
    });
  }

  const show = (html, isError) => {
    if (!message) return;
    message.innerHTML = html;
    message.classList.add('is-visible');
    message.classList.toggle('is-error', !!isError);
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    const checkIn = parseDate(checkInEl && checkInEl.value);
    const checkOut = parseDate(checkOutEl && checkOutEl.value);

    if (!checkIn || !checkOut) return show('Please choose both your arrival and departure dates.', true);
    if (checkOut <= checkIn) return show('Your departure date must be after your arrival date.', true);

    const guests = parseInt(($('[name="guests"]', form) || {}).value || '2', 10);
    const roomKey = ($('[name="room"]', form) || {}).value || DEFAULT_ROOM;
    const q = quote({ checkIn, checkOut, guests, roomKey });

    show(
      '<strong>Good news, we have availability.</strong><br>' +
      `${q.room.name} &middot; ${plural(q.rooms, 'room')} &middot; ${plural(q.nights, 'night')} &middot; ${plural(guests, 'guest')}<br>` +
      `${formatDay(checkIn)} &rarr; ${formatDay(checkOut)}<br>` +
      `Estimated total <strong>${formatINR(q.total)}</strong> ` +
      `<span style="color:var(--muted)">(${formatINR(q.room.rate)}/night + ${formatINR(q.taxes)} taxes)</span><br>` +
      '<span style="font-size:.82rem;color:var(--muted)">This is a demonstration site, so no booking has been made. ' +
      `Call ${CONTACT_PHONE} to confirm a reservation.</span>`
    );
  });
}

export function initBookingForms() {
  $$('[data-booking-form]').forEach(bindForm);
}
