# Abinaya & Mukesh — digital wedding invitation

A mobile-first, single-page wedding invitation built with React, Vite, Tailwind
CSS and Framer Motion. It includes the invitation wording, a live countdown,
the full schedule, a photo gallery with lightbox, an RSVP form that writes to a
private Google Sheet, a QR/share card, contacts, maps and calendar links.

It is designed to be hosted **free on GitHub Pages**, with **no paid backend**
and **no account or login for guests**.

> ### Sample content — replace before sharing
>
> Every name, date, venue, phone number and photograph in this repository is
> fictional sample content. The couple is “Abinaya & Mukesh”, the date is
> 12 February 2027, and all phone numbers are `+91 98400 000xx` placeholders.
> Edit [`src/config/wedding.ts`](src/config/wedding.ts) before sending the link
> to anyone. See [Make it yours](#make-it-yours).
>
> **Resuming work?** Read [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md) first — it
> is the complete handover brief, including what is live, what is still fake,
> and how to continue in a fresh chat. Deployment status, limitations and the
> remaining checklist are tracked in [`OPEN-ITEMS.md`](OPEN-ITEMS.md).

---

## What is included

| Area | Details |
| --- | --- |
| **Invitation** | Animated envelope/seal intro, Hero, invitation wording, family names, Tamil line, ornamental styling. |
| **Countdown** | Live days/hours/minutes/seconds to the wedding in `Asia/Kolkata`, with graceful past-date behaviour. |
| **Schedule** | Three configurable events with dates, times, venues, dress code, maps, directions and “add to calendar”. |
| **Gallery** | Responsive WebP gallery, lazy loading, keyboard/swipe lightbox, captions and alt text. |
| **RSVP** | No login. Name, optional mobile, accept/decline, attendee stepper, message, validation, success/error states, duplicate and throttle feedback, honeypot and time trap. |
| **Sharing** | Native share sheet, WhatsApp, copy link, generated QR code and a downloadable print-ready QR card. |
| **Practical** | Google Maps directions, Google Calendar links, tap-to-call contacts, printable wording, reduced-motion support and skip link. |
| **Backend** | Google Apps Script web app + private Google Sheet, with server validation, dedupe, rate limiting, formula-injection protection and a live summary tab. |

The RSVP endpoint is unauthenticated because guests should not need an account.
That means it is public and cannot be made completely spam-proof. The script
adds practical protections, but the honest limitations are documented in
[`apps-script/README.md`](apps-script/README.md#honest-limitations).

---

## Tech stack

- **React 19** + **TypeScript**
- **Vite 7**
- **Tailwind CSS 4** via `@tailwindcss/vite`
- **Framer Motion** for reveal animations
- **Fontsource** self-hosted fonts: Cormorant Garamond, Jost, Noto Serif Tamil
- **qrcode** for the share card
- **Google Apps Script** + **Google Sheets** for RSVP
- **GitHub Actions** + **GitHub Pages** for free hosting

No cookies, no analytics, no third-party trackers, no external font CDN.

---

## Quick start

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Open <http://localhost:5173>. The RSVP form runs in **demo mode** until an
endpoint is configured; demo responses never leave the browser.

### Production build

```bash
npm run typecheck
npm run build
npm run preview
```

Open <http://localhost:4173>. Always test the production build on a phone
before sharing the link.

### Environment variables

Copy [`.env.example`](.env.example) to `.env.local`:

```bash
# Optional — leave blank for demo mode.
VITE_RSVP_ENDPOINT=https://script.google.com/macros/s/AKfycb…/exec

# Used for canonical URLs, Open Graph and QR/share links.
VITE_SITE_URL=https://your-name.github.io/marriage-template

# Only needed outside GitHub Actions.
# VITE_BASE_PATH=/marriage-template/
```

`VITE_RSVP_ENDPOINT` is baked into the public JavaScript. That is expected: it
is a public endpoint, not a credential. Never put a Google API key, OAuth
client secret or spreadsheet ID in the frontend.

---

## Make it yours

### 1. Wedding details — one file

Everything guests see is in
[`src/config/wedding.ts`](src/config/wedding.ts):

- couple names, order and full names
- wedding date, time zone, city, venue
- events, addresses, map queries, dress codes
- RSVP deadline, max attendees, labels and messages
- gallery entries and alt text
- family contacts
- share message, hashtag and SEO metadata
- palette and typography tokens

The matching types live in [`src/config/types.ts`](src/config/types.ts). The
TypeScript compiler will tell you if a required field is missing.

Update these values first, then run `npm run typecheck && npm run build`.

### 2. Real photographs

The repository ships with original botanical artwork so it looks complete
before the couple's photographs are ready. To use real photos:

```bash
mkdir -p photos
# copy JPG/PNG originals into ./photos
npm run images
```

`npm run images` writes optimised WebP files to
`public/images/gallery/` (a max-width 1600px version and an 800px phone
version) and prints ready-to-paste gallery entries. Paste them into
`wedding.gallery.photos` and replace the generated placeholders.

The original files in `photos/` are ignored by git. For the hero image, replace
`public/images/hero.webp` with a portrait-friendly crop (roughly 3:4 or 4:5).

### 3. Social preview card

After changing names, date or hero image:

```bash
npm run og
```

This renders `public/images/og-image.jpg` at 1200×630 using the real names and
date from the config. It requires Google Chrome or `CHROME_PATH`. Commit the
result. WhatsApp and iMessage read this static file; they do not run
JavaScript.

### 4. Palette

The palette in `wedding.theme.palette` is applied as CSS variables at runtime.
The defaults are ivory, blush, sage and champagne gold. Keep the muted/gold
text colours dark enough for readable contrast; the shipped values are tested.

---

## RSVP setup (Google Sheets)

The full walkthrough is in
[`apps-script/README.md`](apps-script/README.md). The short version:

1. Create a private Google Sheet.
2. **Extensions → Apps Script**, paste [`apps-script/Code.gs`](apps-script/Code.gs).
3. Run `setup` once. It creates the `RSVPs` and `Summary` tabs.
4. **Deploy → New deployment → Web app**, execute as **Me**, access **Anyone**.
5. Copy the `/exec` URL.
6. In GitHub: **Settings → Secrets and variables → Actions → Variables**, add
   `RSVP_ENDPOINT` with the `/exec` URL.
7. Push to `main`. The workflow rebuilds the site with that endpoint.

You can use the site without an endpoint: it stays in demo mode, shows a clear
notice, and stores the response only on the current device. That is useful for
reviewing the design, not for collecting real RSVPs.

### Verify the real endpoint

```bash
npm run test:rsvp -- "https://script.google.com/macros/s/AKfycb…/exec"
```

Then open the private sheet and confirm the `TEST RSVP …` row exists. Delete
the row afterwards. This is the only way to prove the deployed backend works;
a local mock cannot validate your Google permissions or deployment settings.

---

## Deploy to GitHub Pages

1. Create a GitHub repository and push this project to `main`.
2. In the repository: **Settings → Pages → Build and deployment → Source:
   GitHub Actions**.
3. In **Settings → Secrets and variables → Actions → Variables**, optionally
   add `RSVP_ENDPOINT`.
4. Push to `main`, or run **Actions → Deploy to GitHub Pages → Run workflow**.

The workflow
([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)):

- installs with `npm ci`
- reads `base_url` and `base_path` from `actions/configure-pages`
- builds with the correct project-site base path (e.g. `/marriage-template/`)
- publishes `dist/` through GitHub Pages

No localhost URLs are used in production: `VITE_SITE_URL` is set from the Pages
metadata, and all assets are prefixed with the Pages base path.

### Custom domain

Set the custom domain in **Settings → Pages**, then set `VITE_SITE_URL` to the
custom origin in the workflow (or leave the Pages metadata in place and use the
domain's canonical URL). Keep the path empty for a root domain.

### Manual deploy (no Actions)

```bash
VITE_BASE_PATH=/marriage-template/ \
VITE_SITE_URL=https://your-name.github.io/marriage-template \
npm run build
# publish dist/ with your preferred tool
```

---

## Testing

### Automated checks in this repository

```bash
npm run typecheck   # TypeScript
npm run build       # production bundle
```

The repository also contains a local end-to-end harness:

```bash
# Terminal 1 — a local stand-in for Apps Script
npm run mock:rsvp

# Terminal 2 — production preview with the mock endpoint
VITE_RSVP_ENDPOINT=http://127.0.0.1:8787 \
VITE_SITE_URL=http://127.0.0.1:4173 \
npm run build
npm run preview -- --port 4173

# Terminal 3 — the guest journey
npm run test:e2e
```

The journey test covers:

- landing page and all sections
- mobile menu open/close
- gallery lightbox with arrow keys and Escape
- empty-form validation with accessible errors
- successful RSVP, including the attendee count
- proof that the endpoint actually received the correct record
- duplicate-submission blocking
- share link copy and QR rendering
- intro cover animation and session memory
- desktop anchor scrolling below the fixed header
- zero browser console/page errors

The mock writes to `.tmp/rsvp-received.jsonl`. It is for local development
only, not part of the deployed site.

### Manual checklist before sharing

**Content**

- [ ] Names, date, time zone, venue and all three events are correct.
- [ ] Every phone number and contact name is real and reachable.
- [ ] RSVP deadline is correct and still in the future.
- [ ] Map links open the right venue.
- [ ] Calendar links create the right event at the right time.
- [ ] Tamil/multilingual text renders correctly on a phone.
- [ ] Photographs are the couple's, with meaningful alt text.
- [ ] OG image shows the right names/date (test in a WhatsApp chat with
      yourself).

**RSVP**

- [ ] `RSVP_ENDPOINT` is set in GitHub Actions and the site is **not** in
      demo mode.
- [ ] `npm run test:rsvp` succeeds and the test row appears in the sheet.
- [ ] The sheet is private and only shared with the families.
- [ ] Sample row is deleted from `RSVPs`.
- [ ] Accept flow shows the attendee stepper and confirms the number.
- [ ] Decline flow hides the attendee stepper and sends 0 attendees.
- [ ] Refreshing and resubmitting the same family is blocked.
- [ ] A blank name, invalid phone and no attendance choice show helpful errors.
- [ ] Summary formulas update after a test response.

**Devices and deployment**

- [ ] Production URL loads over HTTPS from a phone on mobile data.
- [ ] No localhost or `example.com` URLs appear in the built HTML/JS.
- [ ] Gallery images lazy-load and the lightbox swipes/closes on a phone.
- [ ] Intro can be skipped/tapped and does not trap focus.
- [ ] Keyboard-only path works: skip link, nav, form, lightbox.
- [ ] Reduced-motion setting does not hide content.
- [ ] WhatsApp/iMessage preview shows the image and correct title.
- [ ] Music control is absent because no track is configured (or starts only
      after a tap if one is added).
- [ ] Test a real submission, then delete it from the sheet.

---

## Accessibility and performance notes

- Semantic landmarks, one `h1`, labelled form fields, fieldsets/legend for the
  attendance choice, visible focus rings and a skip link.
- Errors use `aria-invalid`, `aria-describedby` and `role="alert"`; focus moves
  to the first invalid field and to the success heading.
- The lightbox is a modal dialog with Escape, arrow-key navigation and focus
  restoration.
- All motion respects `prefers-reduced-motion`; the intro is a real dialog with
  a keyboard-accessible button.
- Images are WebP with width/height attributes, lazy loading below the fold and
  an eager, high-priority hero.
- Fonts are self-hosted and subsetted by Fontsource; there are no third-party
  font requests.
- No autoplay audio. The optional music toggle only plays after an explicit
  tap, and is disabled when no track is configured.
- The page ships no analytics, cookies or tracking pixels.

---

## Project structure

```
.github/workflows/deploy.yml   GitHub Pages build + deploy
apps-script/
  Code.gs                      RSVP web app: validation, dedupe, sheet writer
  appsscript.json              India time zone + web-app manifest
  README.md                    Sheet + deployment walkthrough
public/
  favicon.svg, apple-touch-icon.png, monogram.png
  images/hero.webp             hero artwork (replace with a real photo)
  images/gallery/*.webp        gallery placeholders
  images/og-image.jpg          1200×630 social preview
scripts/
  generate-art-assets.mjs      regenerates the placeholder artwork
  generate-og.mjs              renders the social preview card
  optimize-images.mjs          converts real photos to WebP
  mock-rsvp-server.mjs         local-only endpoint stand-in
  test-rsvp.mjs                real POST against a deployed endpoint
  e2e-journey.mjs              full guest journey test
  screenshot.mjs               visual smoke screenshots (local)
src/
  config/wedding.ts            ← all wedding content
  config/types.ts              config types
  components/                  Hero, Invitation, Countdown, Events, Gallery,
                               Lightbox, Rsvp, Share, Contacts, Footer, Intro…
  lib/                         date/maps/calendar, RSVP client, share helpers
  hooks/useCountdown.ts
  index.css                    Tailwind theme, palette, typography, components
  App.tsx, main.tsx
```

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Site is blank after deployment | Check the Actions log; confirm Pages source is **GitHub Actions**. A project site must be built with `VITE_BASE_PATH=/<repo>/` (the workflow does this). |
| Broken images/fonts on GitHub Pages | The base path is wrong. Deploy through the workflow or set `VITE_BASE_PATH` manually. |
| “Preview mode” on the live site | `RSVP_ENDPOINT` variable is missing or the workflow has not rerun since it was added. |
| QR points to localhost | `VITE_SITE_URL` was not set during the build. Rebuild with the public URL. |
| WhatsApp shows no image | `og-image.jpg` is missing, too large, or the canonical URL is wrong. Rebuild, then re-share the link (previews are cached). |
| RSVP returns HTML/login | Apps Script web app access is not **Anyone** — redeploy. |
| RSVP says duplicate | That name/phone was already submitted from this device or within 3 minutes on the server. Edit the sheet directly if needed. |
| Fonts look wrong | Ensure `npm install` completed and the Fontsource imports in `src/main.tsx` are present. |

---

## Privacy

- RSVP data is written to a private Google Sheet owned by the couple's family.
- The website can only **append**; it has no read API and never exposes the
  sheet or other guests' responses.
- No analytics, cookies, tracking pixels, ad networks or third-party API keys
  are used.
- The endpoint URL is public by design. Do not use it for sensitive data beyond
  what the form asks for, and never put the sheet URL or credentials in the
  frontend.
- The sample content and placeholder photographs must be replaced before the
  site is shared publicly.

---

## License

Personal project. The code is provided for the couple and their families; the
placeholder artwork and sample content should not be reused as a real
invitation.
