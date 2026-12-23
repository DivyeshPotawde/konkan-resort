<div align="center">

# Konkan Resort

**A multi-page demo website for a fictional beachfront resort in Tarkarli, Maharashtra.**

The front end is static HTML, CSS and JavaScript. It talks to a small Node.js MVC backend that has no dependencies.

[![Live demo](https://img.shields.io/badge/demo-live-0f4c4a?style=flat-square)](https://divyeshpotawde.github.io/konkan-resort/)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A518-339933?style=flat-square&logo=node.js&logoColor=white)
![Dependencies](https://img.shields.io/badge/dependencies-0-c08b3e?style=flat-square)

**[View the live site](https://divyeshpotawde.github.io/konkan-resort/)**

</div>

---

## Contents

- [About](#about)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [API reference](#api-reference)
- [Deployment](#deployment)
- [Security](#security)
- [Credits](#credits)
- [Disclaimer](#disclaimer)

## About

Konkan Resort is a portfolio project that looks and works like a real hotel website. Its layout follows the
patterns used by working resort sites: a full-screen hero, an availability bar, room listings with rates, dining
and experience sections, guest reviews, packages, a gallery and a contact page with an FAQ.

The resort itself is made up. Tarkarli, Malvan, Sindhudurg fort, the Karli backwaters and Malvani cuisine are real,
and the copy is written around them.

## Features

**Website**

- Seven pages: Home, Rooms, Dining, Experiences, Offers, Gallery and Contact
- Hero slideshow, scroll-reveal animations and animated statistics
- Availability form that checks the dates and estimates the price, including 12% GST
- Gallery with five category filters and a lightbox you can drive with the keyboard
- Tabbed restaurant menus, a review slider and an FAQ accordion
- Responsive down to 360px, with a slide-out mobile menu
- Respects `prefers-reduced-motion`
- A Talkk AI chat assistant embedded on every page

**Backend**

- Stores enquiry and newsletter submissions in a JSON Lines file
- Validates input on the server, limits requests per IP and catches bots with a honeypot field
- Includes a dashboard at `/admin`, protected by a bearer token, for reading submissions
- Serves the site from a whitelist, so server code, data and dot-files can never be downloaded
- Uses only Node.js built-ins, so there is no `npm install` step

## Tech stack

| Layer    | Technology                                                        |
| -------- | ----------------------------------------------------------------- |
| Markup   | Semantic HTML5                                                    |
| Styling  | CSS3 with custom properties, Grid and Flexbox. No framework       |
| Scripts  | Vanilla JavaScript in native ES modules. No build step            |
| Backend  | Node.js 18+ using the `http`, `fs` and `crypto` built-in modules  |
| Fonts    | Cormorant Garamond and Jost, from Google Fonts                    |
| Hosting  | GitHub Pages for the static site                                  |

## Project structure

```
konkan-resort/
├── index.html                  Home page
├── rooms.html                  Rooms and rates
├── dining.html                 Restaurants and menus
├── experiences.html            Activities, spa and itinerary
├── offers.html                 Packages and weddings
├── gallery.html                Filterable photo gallery
├── contact.html                Enquiry form, map and FAQ
│
├── assets/
│   ├── css/
│   │   └── style.css           Design tokens, layout and components
│   ├── img/
│   │   └── favicon.svg
│   └── js/
│       ├── app.js              Entry point: starts every component
│       ├── config.js           API URL and contact details
│       ├── core/
│       │   └── dom.js          Shared DOM and formatting helpers
│       ├── data/
│       │   └── rooms.js        Room catalogue and pricing rules
│       ├── services/
│       │   └── api.service.js  Sends form data to the backend
│       └── components/         One file per UI behaviour
│           ├── navigation.js   header.js        hero-slider.js
│           ├── scroll-reveal.js counters.js     booking-form.js
│           ├── gallery.js      testimonials.js  tabs.js
│           └── faq.js          enquiry-form.js  newsletter.js  footer.js
│
├── server/
│   ├── index.js                Entry point: starts the HTTP server
│   ├── data/                   Submissions and admin token (git-ignored)
│   └── src/
│       ├── app.js              Wires the layers together and handles errors
│       ├── config/             Environment-based settings
│       ├── routes/             Maps method + path to a controller action
│       ├── controllers/        Request handlers (submission, admin, static)
│       ├── models/             Submission validation and storage
│       ├── middleware/         CORS, rate limiting, admin auth
│       ├── views/              Admin dashboard HTML
│       └── utils/              HTTP helpers and error type
│
├── .env.example                Documented environment variables
├── .editorconfig
├── .nojekyll                   Tells GitHub Pages to serve files as-is
└── package.json
```

The HTML pages stay at the repository root so GitHub Pages can serve them without a build step.

## Architecture

The backend follows Model-View-Controller with a thin router in front:

```mermaid
flowchart LR
    B[Browser] -->|HTTP| A[app.js]
    A --> M1[cors]
    A --> R[routes]
    R --> C1[submission.controller]
    R --> C2[admin.controller]
    A -->|no route matched| C3[static.controller]
    C1 --> M2[rate-limit]
    C1 --> M3[auth]
    C1 --> MD[(submission.model)]
    MD --> F[(submissions.jsonl)]
    C2 --> V[views/admin.html]
    C3 --> P[HTML, CSS, JS, images]
```

| Layer       | Responsibility                                                                 |
| ----------- | ------------------------------------------------------------------------------ |
| Model       | `submission.model.js` cleans input, enforces validation rules and reads and writes records |
| View        | The seven public pages, plus `server/src/views/admin.html` for the dashboard   |
| Controller  | Turns a request into a model call and an HTTP response; holds no business rules |
| Middleware  | Cross-cutting checks: CORS, rate limiting, bearer-token auth                   |
| Routes      | One table listing every endpoint                                              |

Each layer is created by a factory function that receives its dependencies, so you can swap the storage backend
or the config without touching the controllers.

On the front end, every component in `assets/js/components/` exports one `init` function. Each looks for its
own markup and returns straight away when the markup isn't there. `app.js` starts them all inside `try/catch`,
so one broken component cannot take down the rest of the page.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer

### Run locally

```bash
git clone https://github.com/DivyeshPotawde/konkan-resort.git
cd konkan-resort
npm start
```

Then open <http://localhost:8777>.

| Command         | What it does                                  |
| --------------- | --------------------------------------------- |
| `npm start`     | Starts the server on port 8777                |
| `npm run dev`   | Starts the server and restarts it on file changes |
| `npm run check` | Checks the syntax of both entry points        |

> The site uses ES modules, which browsers will not load from `file://`. Open it through `npm start` or any
> static server, not by double-clicking `index.html`.

### Read submissions

1. Submit the form at <http://localhost:8777/contact.html>.
2. Open <http://localhost:8777/admin>.
3. Paste the token from `server/data/admin-token.txt`. The server creates this file the first time it runs.

## Configuration

All settings are optional environment variables. See [`.env.example`](.env.example).

| Variable          | Default                              | Purpose                                         |
| ----------------- | ------------------------------------ | ----------------------------------------------- |
| `PORT`            | `8777`                               | Port the server listens on                      |
| `ADMIN_TOKEN`     | Generated and saved to `server/data` | Token for the dashboard and `GET /api/enquiries` |
| `ALLOWED_ORIGINS` | `https://divyeshpotawde.github.io`   | Comma-separated sites allowed to call the API   |
| `DATA_DIR`        | `server/data`                        | Folder where submissions are stored             |

On Node 20.6 and later you can load a `.env` file directly:

```bash
node --env-file=.env server/index.js
```

To point the front end at a hosted backend, set `API_BASE_URL` in [`assets/js/config.js`](assets/js/config.js).

## API reference

### `POST /api/enquiries`

Saves an enquiry or a newsletter signup.

```json
{
  "type": "enquiry",
  "name": "Meera Deshpande",
  "email": "meera@example.com",
  "phone": "+91 98200 11223",
  "guests": "2 Guests",
  "arrival": "2027-01-14",
  "nights": "3 nights",
  "interest": "A quiet beach stay",
  "message": "Arriving by the Tejas. Anniversary trip."
}
```

For a newsletter signup, send `{ "type": "newsletter", "email": "..." }`.

| Status | Meaning                                                   |
| ------ | --------------------------------------------------------- |
| `201`  | Saved. The body is `{ "ok": true, "id": "<uuid>" }`       |
| `400`  | The body is not a JSON object                             |
| `413`  | The body is larger than 20 KB                             |
| `422`  | Validation failed. `error` says which field and why       |
| `429`  | More than 8 submissions from one IP within 10 minutes     |

### `GET /api/enquiries`

Lists every submission, newest first. Requires the header `Authorization: Bearer <ADMIN_TOKEN>`.

```json
{ "ok": true, "count": 2, "submissions": [ { "id": "...", "type": "enquiry", "receivedAt": "..." } ] }
```

Returns `401` if the token is missing or wrong.

## Deployment

### Front end: GitHub Pages

Pages publishes the `main` branch from the repository root, so every push to `main` goes live at
<https://divyeshpotawde.github.io/konkan-resort/>.

GitHub Pages cannot run Node.js. On the live site the forms say there is no server attached, and nothing is saved.

### Backend: any Node.js host

To make the forms work online:

1. Deploy this repository to a Node host such as Render, Railway or Fly.io, with `npm start` as the start command.
2. Set `ADMIN_TOKEN` and `ALLOWED_ORIGINS` in the host's settings.
3. Set `API_BASE_URL` in `assets/js/config.js` to the backend's URL, then push.

> Many hosts wipe the disk on every deploy. For lasting storage, attach a persistent volume and point `DATA_DIR`
> at it, or replace the file storage in `submission.model.js` with a database.

## Security

- **Input:** the server trims every value, strips control characters and caps its length before storing it. The
  dashboard escapes everything it shows.
- **Auth:** the admin token is compared in constant time with `crypto.timingSafeEqual`.
- **Abuse:** the server limits submissions per IP, caps request bodies at 20 KB and drops honeypot submissions.
- **Files:** the server only sends known file types, blocks `server/`, `node_modules/` and every dot-file, and
  rejects path traversal.
- **Secrets:** `server/data/` and `.env` are git-ignored, so tokens and submissions never reach the repository.

## Credits

- Photographs from [Unsplash](https://unsplash.com) contributors, loaded from the Unsplash CDN
- Chat assistant by [Talkk](https://talkk.in)
- Typefaces from [Google Fonts](https://fonts.google.com)
- Map from [OpenStreetMap](https://www.openstreetmap.org) contributors

## Disclaimer

This is a demonstration project. Konkan Resort does not exist. The rates, reviews, staff names, phone numbers and
email addresses are invented, and every page says so in its footer. The project has no licence yet, so all rights
are reserved by default.

---

<div align="center">

Built by **[Divyesh Potawde](https://github.com/DivyeshPotawde)**

</div>
