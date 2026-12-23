/* ==========================================================================
   Konkan Resort — site behaviour
   Vanilla JS, no dependencies. Every module exits quietly if its
   markup is not on the current page.
   ========================================================================== */
(function () {
  'use strict';

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ----------------------------------------------------------------------
     1. Mobile navigation
     ---------------------------------------------------------------------- */
  function initNav() {
    const toggle = $('.nav-toggle');
    const nav = $('.nav');
    if (!toggle || !nav) return;

    const close = () => {
      document.body.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const open = document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    $$('.nav__link', nav).forEach(link => link.addEventListener('click', close));

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
    });

    document.addEventListener('click', e => {
      if (!document.body.classList.contains('nav-open')) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      close();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) close();
    });
  }

  /* ----------------------------------------------------------------------
     2. Sticky header shadow + back to top
     ---------------------------------------------------------------------- */
  function initScrollChrome() {
    const header = $('.site-header');
    const toTop = $('.to-top');

    const onScroll = () => {
      const y = window.scrollY;
      if (header) header.classList.toggle('is-stuck', y > 12);
      if (toTop) toTop.classList.toggle('is-visible', y > 600);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
  }

  /* ----------------------------------------------------------------------
     3. Hero slideshow
     ---------------------------------------------------------------------- */
  function initHero() {
    const slides = $$('.hero__slide');
    if (slides.length < 2) return;

    const dotWrap = $('.hero__dots');
    let index = 0;
    let timer = null;

    const dots = slides.map((_, i) => {
      const d = document.createElement('button');
      d.className = 'hero__dot' + (i === 0 ? ' is-active' : '');
      d.type = 'button';
      d.setAttribute('aria-label', 'View slide ' + (i + 1));
      d.addEventListener('click', () => { go(i); restart(); });
      if (dotWrap) dotWrap.appendChild(d);
      return d;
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
      timer = setInterval(() => go(index + 1), 6500);
    }

    restart();
    document.addEventListener('visibilitychange', () => {
      document.hidden ? clearInterval(timer) : restart();
    });
  }

  /* ----------------------------------------------------------------------
     4. Scroll reveal
     ---------------------------------------------------------------------- */
  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('is-in'));
      return;
    }

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px' });

    items.forEach(el => io.observe(el));
  }

  /* ----------------------------------------------------------------------
     5. Animated counters
     ---------------------------------------------------------------------- */
  function initCounters() {
    const nums = $$('[data-count]');
    if (!nums.length || !('IntersectionObserver' in window)) {
      nums.forEach(n => { n.textContent = n.dataset.count + (n.dataset.suffix || ''); });
      return;
    }

    const run = el => {
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const decimals = (el.dataset.count.split('.')[1] || '').length;
      const duration = 1600;
      const start = performance.now();

      const step = now => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (e.isIntersecting) { run(e.target); obs.unobserve(e.target); }
      });
    }, { threshold: 0.5 });

    nums.forEach(n => io.observe(n));
  }

  /* ----------------------------------------------------------------------
     6. Booking / availability form
     ---------------------------------------------------------------------- */
  const RATES = {
    'garden-cottage': 5400,
    'sea-view': 7900,
    'heritage-suite': 11500,
    'pool-villa': 16800,
    'backwater-villa': 14200,
    'beach-house': 21000
  };

  const ROOM_NAMES = {
    'garden-cottage': 'Garden Cottage',
    'sea-view': 'Sea View Deluxe',
    'heritage-suite': 'Konkani Heritage Suite',
    'pool-villa': 'Private Pool Villa',
    'backwater-villa': 'Backwater Stilt Villa',
    'beach-house': 'Beach House (3BHK)'
  };

  const fmtINR = n => '₹' + n.toLocaleString('en-IN');

  function toDate(str) {
    if (!str) return null;
    const d = new Date(str + 'T00:00:00');
    return isNaN(d) ? null : d;
  }

  function initBooking() {
    const forms = $$('[data-booking-form]');
    if (!forms.length) return;

    const today = new Date();
    const iso = d => d.toISOString().slice(0, 10);
    const tomorrow = new Date(today.getTime() + 86400000);

    forms.forEach(form => {
      const inEl = $('[name="checkin"]', form);
      const outEl = $('[name="checkout"]', form);
      const msg = $('[data-booking-msg]', form) || $('[data-booking-msg]', form.parentElement);

      if (inEl) {
        inEl.min = iso(today);
        if (!inEl.value) inEl.value = iso(today);
      }
      if (outEl) {
        outEl.min = iso(tomorrow);
        if (!outEl.value) outEl.value = iso(tomorrow);
      }

      // Keep check-out after check-in
      if (inEl && outEl) {
        inEl.addEventListener('change', () => {
          const ci = toDate(inEl.value);
          if (!ci) return;
          const min = new Date(ci.getTime() + 86400000);
          outEl.min = iso(min);
          if (toDate(outEl.value) <= ci) outEl.value = iso(min);
        });
      }

      form.addEventListener('submit', e => {
        e.preventDefault();
        const ci = toDate(inEl && inEl.value);
        const co = toDate(outEl && outEl.value);

        const show = (text, isError) => {
          if (!msg) return;
          msg.innerHTML = text;
          msg.classList.add('is-visible');
          msg.classList.toggle('is-error', !!isError);
        };

        if (!ci || !co) return show('Please choose both your arrival and departure dates.', true);
        if (co <= ci) return show('Your departure date must be after your arrival date.', true);

        const nights = Math.round((co - ci) / 86400000);
        const guests = parseInt(($('[name="guests"]', form) || {}).value || '2', 10);
        const roomKey = (($('[name="room"]', form) || {}).value) || 'sea-view';
        const nightly = RATES[roomKey] || 7900;
        const rooms = Math.max(1, Math.ceil(guests / 3));
        const subtotal = nightly * nights * rooms;
        const taxes = Math.round(subtotal * 0.12);

        const fmtDay = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

        show(
          '<strong>Good news — we have availability.</strong><br>' +
          ROOM_NAMES[roomKey] + ' · ' + rooms + ' room' + (rooms > 1 ? 's' : '') + ' · ' +
          nights + ' night' + (nights > 1 ? 's' : '') + ' · ' + guests + ' guest' + (guests > 1 ? 's' : '') +
          '<br>' + fmtDay(ci) + ' → ' + fmtDay(co) +
          '<br>Estimated total <strong>' + fmtINR(subtotal + taxes) + '</strong> ' +
          '<span style="color:var(--muted)">(' + fmtINR(nightly) + '/night + ' + fmtINR(taxes) + ' taxes)</span>' +
          '<br><span style="font-size:.82rem;color:var(--muted)">This is a demonstration site — no booking has been made. ' +
          'Call +91 98220 44178 to confirm a real reservation.</span>'
        );
      });
    });
  }

  /* ----------------------------------------------------------------------
     7. Gallery filter + lightbox
     ---------------------------------------------------------------------- */
  function initGallery() {
    const shots = $$('.shot');
    if (!shots.length) return;

    /* --- filtering --- */
    const filters = $$('[data-filter]');
    filters.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.filter;
        filters.forEach(b => b.classList.toggle('is-active', b === btn));
        shots.forEach(s => {
          const match = key === 'all' || (s.dataset.cat || '').split(' ').includes(key);
          s.classList.toggle('is-hidden', !match);
        });
      });
    });

    /* --- lightbox --- */
    const box = $('.lightbox');
    if (!box) return;

    const img = $('.lightbox__img', box);
    const cap = $('.lightbox__cap', box);
    let current = 0;

    const visible = () => shots.filter(s => !s.classList.contains('is-hidden'));

    function open(shot) {
      const list = visible();
      current = list.indexOf(shot);
      render();
      box.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function render() {
      const list = visible();
      if (!list.length) return;
      current = (current + list.length) % list.length;
      const source = $('img', list[current]);
      img.src = source.dataset.full || source.src;
      img.alt = source.alt;
      cap.textContent = source.alt + '  ·  ' + (current + 1) + ' / ' + list.length;
    }

    function close() {
      box.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    shots.forEach(s => s.addEventListener('click', () => open(s)));
    $('.lightbox__close', box).addEventListener('click', close);
    $('.lightbox__btn--prev', box).addEventListener('click', () => { current--; render(); });
    $('.lightbox__btn--next', box).addEventListener('click', () => { current++; render(); });
    box.addEventListener('click', e => { if (e.target === box) close(); });

    document.addEventListener('keydown', e => {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') { current--; render(); }
      if (e.key === 'ArrowRight') { current++; render(); }
    });
  }

  /* ----------------------------------------------------------------------
     8. Testimonial slider
     ---------------------------------------------------------------------- */
  function initQuotes() {
    const wrap = $('.quotes');
    if (!wrap) return;

    const items = $$('.quote', wrap);
    const nav = $('.quotes__nav', wrap);
    if (items.length < 2) return;

    let i = 0;
    let timer;

    const dots = items.map((_, n) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'quotes__dot' + (n === 0 ? ' is-active' : '');
      d.setAttribute('aria-label', 'Read review ' + (n + 1));
      d.addEventListener('click', () => { go(n); restart(); });
      if (nav) nav.appendChild(d);
      return d;
    });

    function go(n) {
      items[i].classList.remove('is-active');
      dots[i].classList.remove('is-active');
      i = (n + items.length) % items.length;
      items[i].classList.add('is-active');
      dots[i].classList.add('is-active');
    }

    function restart() {
      clearInterval(timer);
      timer = setInterval(() => go(i + 1), 7000);
    }
    restart();
  }

  /* ----------------------------------------------------------------------
     9. Tabs (dining menus)
     ---------------------------------------------------------------------- */
  function initTabs() {
    const groups = $$('[data-tabs]');
    groups.forEach(group => {
      const tabs = $$('.tab', group);
      const panels = $$('.tab-panel', group);
      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          tabs.forEach(t => t.classList.toggle('is-active', t === tab));
          panels.forEach(p => p.classList.toggle('is-active', p.id === tab.dataset.panel));
        });
      });
    });
  }

  /* ----------------------------------------------------------------------
     10. FAQ accordion
     ---------------------------------------------------------------------- */
  function initFaq() {
    const items = $$('.faq__item');
    if (!items.length) return;

    items.forEach(item => {
      const q = $('.faq__q', item);
      const a = $('.faq__a', item);
      if (!q || !a) return;

      q.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');

        items.forEach(other => {
          other.classList.remove('is-open');
          const oa = $('.faq__a', other);
          if (oa) oa.style.maxHeight = null;
          const oq = $('.faq__q', other);
          if (oq) oq.setAttribute('aria-expanded', 'false');
        });

        if (!isOpen) {
          item.classList.add('is-open');
          a.style.maxHeight = a.scrollHeight + 'px';
          q.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ----------------------------------------------------------------------
     API helper — sends form data to the backend in /server.
     Served from the Node server (localhost) it uses the same origin. On any
     other host (e.g. GitHub Pages) there is no server, so set
     window.KONKAN_API_BASE in js/config.js to a hosted backend URL.
     ---------------------------------------------------------------------- */
  function postToApi(payload) {
    const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    const base = typeof window.KONKAN_API_BASE === 'string' ? window.KONKAN_API_BASE.replace(/\/$/, '') : (isLocal ? '' : null);
    if (base === null) {
      return Promise.resolve({ ok: false, error: 'This hosted demo has no server attached, so nothing was saved. ' +
        'Run the site with "node server/server.js" to try the working forms, or call +91 98220 44178.' });
    }
    return fetch(base + '/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(r => r.json().then(j => ({ status: r.status, j })))
      .then(({ status, j }) => status < 300 && j.ok ? { ok: true } : { ok: false, error: j.error || 'Something went wrong. Please try again.' })
      .catch(() => ({ ok: false, error: 'Could not reach the server. Please try again, or call +91 98220 44178.' }));
  }

  /* ----------------------------------------------------------------------
     11. Enquiry / contact form validation
     ---------------------------------------------------------------------- */
  function initEnquiry() {
    const form = $('[data-enquiry-form]');
    if (!form) return;

    const status = $('[data-enquiry-msg]', form);

    const setError = (field, text) => {
      const holder = field.closest('.field');
      const slot = holder && $('.field__error', holder);
      if (slot) slot.textContent = text || '';
      field.style.borderColor = text ? 'var(--coral)' : '';
    };

    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;

      const name = $('[name="name"]', form);
      const email = $('[name="email"]', form);
      const phone = $('[name="phone"]', form);
      const message = $('[name="message"]', form);

      if (name && name.value.trim().length < 2) { setError(name, 'Please tell us your name.'); ok = false; }
      else if (name) setError(name, '');

      const emailOk = email && /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.value.trim());
      if (email && !emailOk) { setError(email, 'Enter a valid email address.'); ok = false; }
      else if (email) setError(email, '');

      const phoneOk = phone && /^[0-9+\-\s()]{8,16}$/.test(phone.value.trim());
      if (phone && phone.value.trim() && !phoneOk) { setError(phone, 'Enter a valid phone number.'); ok = false; }
      else if (phone) setError(phone, '');

      if (message && message.value.trim().length < 10) { setError(message, 'A little more detail helps us help you.'); ok = false; }
      else if (message) setError(message, '');

      if (!ok) {
        if (status) {
          status.textContent = 'Please correct the highlighted fields.';
          status.classList.add('is-visible', 'is-error');
        }
        return;
      }

      const payload = { type: 'enquiry' };
      new FormData(form).forEach((v, k) => { payload[k] = v; });
      const firstName = name.value.trim().split(' ')[0];
      const btn = $('button[type="submit"]', form);
      if (btn) btn.disabled = true;

      const show = (html, isError) => {
        if (!status) return;
        status.innerHTML = html;
        status.classList.add('is-visible');
        status.classList.toggle('is-error', !!isError);
      };

      postToApi(payload).then(res => {
        if (res.ok) {
          show('<strong>Thank you, ' + firstName + '.</strong><br>' +
            'Your enquiry has been received. Our reservations desk replies within 4 hours, 9 am to 8 pm IST.');
          form.reset();
        } else {
          show(res.error, true);
        }
      }).finally(() => { if (btn) btn.disabled = false; });
    });
  }

  /* ----------------------------------------------------------------------
     12. Newsletter
     ---------------------------------------------------------------------- */
  function initNewsletter() {
    const form = $('.newsletter');
    if (!form) return;
    const note = $('.newsletter__note');
    const input = $('input', form);

    form.addEventListener('submit', e => {
      e.preventDefault();
      const valid = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(input.value.trim());
      if (!note) return;
      if (!valid) { note.textContent = 'Please enter a valid email address.'; return; }
      postToApi({ type: 'newsletter', email: input.value.trim() }).then(res => {
        note.textContent = res.ok ? 'Subscribed. Look out for our monsoon letter.' : res.error;
        if (res.ok) form.reset();
      });
    });
  }

  /* ----------------------------------------------------------------------
     13. Footer year
     ---------------------------------------------------------------------- */
  function initYear() {
    $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
  }

  /* ----------------------------------------------------------------------
     Boot
     ---------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    initNav();
    initScrollChrome();
    initHero();
    initReveal();
    initCounters();
    initBooking();
    initGallery();
    initQuotes();
    initTabs();
    initFaq();
    initEnquiry();
    initNewsletter();
    initYear();
  });
})();
