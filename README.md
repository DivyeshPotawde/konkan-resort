# Konkan Resort — demo website

A static, multi-page marketing site for a fictional beachfront resort at **Tarkarli, Malvan, Sindhudurg** on the
Konkan coast of Maharashtra. Built with plain HTML, CSS and JavaScript — no build step, no frameworks, no
dependencies to install.

## Running it

Open `index.html` directly in a browser, or serve the folder:

```powershell
# Any static server works. For example, with Node installed:
npx serve .
```

A server is not required, but the pages behave slightly better over `http://` than `file://` (the embedded map and
the chat widget both prefer it).

## Pages

| File | Contents |
|---|---|
| `index.html` | Hero slideshow, availability bar, welcome story, animated stats, featured rooms, experience tiles, dining, facilities grid, review slider, offers teaser, location, CTA |
| `rooms.html` | Six room categories as detailed rows, inclusions grid, seasonal rate table, availability bar |
| `dining.html` | Kitchen story, three venues, tabbed sample menus (thalis / seafood / vegetarian / drinks), cooking class, special dining |
| `experiences.html` | Scuba, backwater cruise, Sindhudurg fort, water sports, Ayurvedic spa, yoga, ghats, sample 3-night itinerary |
| `offers.html` | Book-direct benefits, six packages, weddings and buyouts, terms |
| `gallery.html` | 28 filterable photographs with a keyboard-navigable lightbox |
| `contact.html` | Contact details, validated enquiry form, embedded map, travel options, FAQ accordion |

## Structure

```
konkan resort/
├── index.html
├── rooms.html
├── dining.html
├── experiences.html
├── offers.html
├── gallery.html
├── contact.html
├── css/
│   └── style.css      # all styling, design tokens at the top
├── js/
│   └── main.js        # all behaviour, 13 self-contained modules
└── README.md
```

## JavaScript modules

Each module in `js/main.js` checks for its own markup and exits quietly if the current page does not use it, so the
same file is safe to include everywhere.

1. Mobile navigation drawer (click-outside and Escape to close)
2. Sticky header shadow and back-to-top button
3. Hero slideshow with generated dot controls, pauses on tab blur
4. Scroll reveal via `IntersectionObserver`, with a no-support fallback
5. Animated statistic counters
6. Availability form — date constraints, night count, rate estimate
7. Gallery category filter and lightbox (arrow keys, Escape, click-outside)
8. Testimonial slider
9. Tabbed menus
10. FAQ accordion
11. Enquiry form validation with per-field messages
12. Newsletter validation
13. Footer year

## Styling notes

- Design tokens (colour, type, shadow, spacing) are CSS custom properties declared in `:root`.
- Typeface pairing: **Cormorant Garamond** for display, **Jost** for body, loaded from Google Fonts.
- Breakpoints at 1080px, 900px (navigation collapses) and 620px.
- `prefers-reduced-motion` disables animation, transitions and smooth scrolling.

## Chat widget

The Talkk chat widget is embedded on all seven pages, immediately before `</body>`, in the exact order the
configuration snippet requires:

```html
<div class="chat_talkk_widget" data-subreddit="reactjs"></div>
<script type="text/javascript">
    window.chat_widget_reference_no = '6th34e3361gpct1m61hk2ctr74t34d1q6tgpcd8'
    window.bot_type = 'Chat'
</script>
<script src="https://talkk7uatchat.talkk.in/ping"></script>
<link href="https://talkk7uatwebchat.talkk.in/index.css" rel="stylesheet" />
<script src="https://talkk7uatwebchat.talkk.in/index.js"></script>
```

The widget stylesheet is also preloaded in each `<head>` so the launcher does not flash unstyled. The reference
number points at a Talkk **UAT** environment, so the widget will only render while that environment is reachable.

## Images

Photographs are hot-linked from [Unsplash](https://unsplash.com) using their image CDN, sized per use with
`?auto=format&fit=crop&w=…&q=…`. Every URL in this project was checked for a `200` response before being used.
For production you would download and self-host them, and credit the photographers.

## This is a demo

Konkan Resort does not exist. The rates, reviews, staff names, phone numbers and email addresses are invented, and
a banner at the foot of every page says so. The forms validate input and show a confirmation but send nothing — there
is no backend. The places referenced around it are real: Tarkarli, Malvan, Sindhudurg fort, the Karli backwaters,
Amboli, and Malvani cuisine.

## Backend (enquiries and newsletter)

`server/server.js` is a small Node server with no dependencies. Run it with:

```powershell
node server/server.js
```

It serves the site at http://localhost:8777 and saves form submissions to `server/data/submissions.jsonl`
(one JSON object per line, git-ignored). To read them, open http://localhost:8777/admin.html and paste the token
from `server/data/admin-token.txt`, which is generated on first run. Set `ADMIN_TOKEN` to use your own.

- `POST /api/enquiries` saves an enquiry or a newsletter signup. It validates input, limits each IP to 8 per
  10 minutes, and drops submissions that fill the hidden `website` honeypot field.
- `GET /api/enquiries` lists submissions and needs `Authorization: Bearer <token>`.

## Hosting

The static site is published with GitHub Pages at https://divyeshpotawde.github.io/konkan-resort/.
GitHub Pages cannot run Node, so the forms there show a "no server attached" message. To make them work online,
host `server/server.js` on a Node host (Render, Railway, Fly.io), then set `window.KONKAN_API_BASE` in
`js/config.js` to that URL and add the site's origin to `ALLOWED_ORIGINS`.
