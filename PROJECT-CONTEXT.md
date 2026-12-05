# Project context & handover

**Purpose:** this file is the single source of truth for resuming work in a fresh
chat. Read it top to bottom before touching anything. It records what exists,
what was verified, what is still fake, and what must not be claimed.

| | |
|---|---|
| **Project** | Abinaya & Mukesh — digital wedding invitation (reception-only) |
| **Status** | Live on GitHub Pages (new repo/username); RSVP hidden and not connected to real backend |
| **Repo** | https://github.com/balajiBT94/marriage-template (**public**) |
| **Live site** | https://balajiBT94.github.io/marriage-template/ |
| **Branch** | `main` |
| **Last commit at handover** | `6514ed7` — Increase hero image frame size |
| **Handover date** | 5 December 2026 |
| **Local path** | `/Users/aswinipula/Abi-marriage` |

> **One-line truth:** the reception invitation is live on the new GitHub Pages URL with real names/details/photos; the RSVP backend code exists but has never been connected to/tested with a real Google Sheet/Apps Script, and the RSVP UI is currently hidden.

---

## 1. What this is

A mobile-first, single-page luxury Indian wedding invitation built with React,
Vite, TypeScript, Tailwind CSS v4 and Framer Motion, hosted free on GitHub
Pages, with RSVP designed for Google Apps Script + a private Google Sheet.

Design direction: ivory/cream paper, blush, sage, champagne gold; Cormorant
Garamond headings, Jost body, Noto Serif Tamil for the Tamil blessing; botanical
line art, thin gold rules, restrained motion. No stock-photo look, no saturated
colour, no crowded layout.

---

## 2. Read this before you claim anything

These are the traps that caused problems already. Do not repeat them.

1. **Do not say the real RSVP works.** It has never been deployed or tested
   against Google. The live site is in demo mode: `VITE_RSVP_ENDPOINT` is empty,
   so `src/lib/rsvp.ts` stores the submission in `localStorage` and shows a demo
   notice. Only the local mock server has been exercised end-to-end.
2. **Do not deploy a `dist/` built with local URLs.** A build made for E2E used
   `VITE_RSVP_ENDPOINT=http://127.0.0.1:8787` and
   `VITE_SITE_URL=http://127.0.0.1:4173`. Always rebuild through the workflow or
   with real production env values.
3. **Reception content is now real (verify before sharing widely).** Names,
   reception date/time, venue/address/map link, contacts, and selected engagement
   photos have been updated. Remaining placeholders: some gallery captions/alt text may need polish,
   OG/SEO copy may need review, and RSVP is not enabled.
4. **The repository is public.** It contains no secrets. Never commit `.env`,
   real phone numbers you would not publish, or the Sheet ID if the family wants
   it private (the Apps Script URL is public by design anyway).
5. **Surnames are intentionally absent.** The couple renders as just
   `Abinaya` and `Mukesh`. Do not re-add `Raghavan` / `Viswanathan` to
   `couple.*.fullName` unless the user asks. Sample family/parent names still
   contain those surnames and are separate placeholders.

---

## 3. Current state

### Completed in this session (5 Dec 2026)
- Updated invitation to **reception-only** (removed engagement/wedding/muhurtham sections); RSVP UI hidden (moved to open items).
- Names: **Abinaya & Mukesh** (salutations removed per final request). Parents: Daughter of V. Thirunavukkarasu & Gomathi; Son of ChandraSekar & Amutha.
- Reception details: **Friday, 12 March 2027, 7:00 PM onwards (IST)** at **Sri Subramanya Swamy Kalyana Mantapa, Halasuru, Lingayana Palya, Jogupalya, Bengaluru, Karnataka 560008**.
- Directions/map link: **https://maps.app.goo.gl/yWbwiyVEKntPJJ8z8** (used for directions buttons, QR card, and share/location copy).
- Contacts: Bride's family +91 97907 54897; Groom's family +91 97428 87790.
- Intro gate opens on tap/click or scroll/swipe with smooth transition.
- Engagement photos added from `/Users/aswinipula/Downloads/images-abi` (DSC00794/DSC00808/DSC01101) as optimized gallery images; gallery reordered; hero replaced with pasted image and frame/position adjusted; OG image regenerated.
- Repo moved to new username/remote: **https://github.com/balajiBT94/marriage-template.git**; Pages URL: **https://balajiBT94.github.io/marriage-template/**. Pushed commits deployed successfully via GitHub Actions.

### Working and verified

- `npm run typecheck` passes.
- `npm run build` passes, including a GitHub Pages base-path build.
- GitHub Pages deploys successfully from GitHub Actions.
- Deployed HTML verified over HTTPS: `200`, title
  `Abinaya & Mukesh — A Wedding Invitation · 12 February 2027`, canonical
  `https://balajiBT94.github.io/marriage-template/`, OG image resolves, asset
  URLs carry `/marriage-template/`.
- Full Playwright guest journey passes against the **local mock** RSVP endpoint:
  landing → all sections → mobile menu → gallery lightbox (arrows + Escape) →
  empty-form validation → successful RSVP → correct record received → duplicate
  blocked → share link copied and QR rendered → intro cover remembers visit →
  desktop anchors clear the fixed header → zero console/page errors.
- Keyboard focus traps for the intro dialog and mobile menu pass.
- Favicon, Apple touch icon, monogram and a 1200×630 OG card are generated and
  committed.

### Not verified

- Real Google Apps Script RSVP submission (needs the family's Google account).
- Real iPhone Safari / Android Chrome behaviour.
- WhatsApp link preview against the live URL.
- Reduced-motion and slow-network behaviour.

---

## 4. Tech stack and environment

- Node `^20.19.0 || >=22.12.0` (local machine: v26.4.0, npm 11.17.0).
- React 19, Vite 7, TypeScript 5.8, Tailwind v4 via `@tailwindcss/vite`.
- Framer Motion 12, `qrcode`.
- Fonts self-hosted via Fontsource: Cormorant Garamond, Jost, Noto Serif Tamil.
- `sharp` for image processing, `playwright-core` for E2E.
- `esbuild` is an explicit devDependency pinned at `^0.28.2` on purpose. Do not
  remove it; the Vite toolchain needs a resolvable version on this machine.
- Playwright uses the installed Google Chrome:
  `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
  because the bundled Chromium revision is unavailable.

No backend service, database, auth provider, analytics, cookies or paid host.
Free-only constraint is a hard requirement.

---

## 5. File map

```
.
├── src/
│   ├── config/
│   │   ├── wedding.ts        ← THE content file: names, dates, events, venues,
│   │   │                       gallery, contacts, palette, SEO, RSVP config
│   │   └── types.ts          ← WeddingConfig types
│   ├── components/
│   │   ├── IntroGate.tsx     ← tap-to-open wax-seal cover (sessionStorage)
│   │   ├── SiteNav.tsx       ← fixed nav + focus-trapped mobile menu
│   │   ├── Hero.tsx          ← full-bleed hero, names, date, venue
│   │   ├── Invitation.tsx    ← formal wording, parents, Tamil blessing
│   │   ├── Countdown.tsx     ← live countdown, Asia/Kolkata
│   │   ├── Events.tsx        ← multi-event schedule + calendar links
│   │   ├── Gallery.tsx       ← responsive grid + Lightbox.tsx
│   │   ├── Rsvp.tsx          ← form, stepper, success/error states, demo notice
│   │   ├── Share.tsx         ← native share / copy / WhatsApp / QR
│   │   ├── Contacts.tsx      ← family contacts + map link
│   │   ├── Footer.tsx
│   │   ├── MusicToggle.tsx   ← optional, disabled by default, tap-only
│   │   ├── CoupleNames.tsx, Monogram.tsx, Ornaments.tsx,
│   │   └── Reveal.tsx, SectionHeading.tsx, icons.tsx
│   ├── lib/
│   │   ├── rsvp.ts           ← endpoint resolution, validation, dedupe, submit
│   │   ├── site.ts           ← base-aware assets, canonical invite URL
│   │   ├── share.ts          ← share text / WhatsApp helpers
│   │   └── date.ts           ← IST date formatting
│   ├── hooks/useCountdown.ts
│   ├── index.css             ← palette variables, typography, components
│   └── App.tsx, main.tsx
├── apps-script/
│   ├── Code.gs               ← RSVP web app: validation, dedupe, locking, summary
│   ├── appsscript.json       ← manifest (webapp access: ANYONE_ANONYMOUS)
│   └── README.md             ← Sheet + deployment + verification guide
├── scripts/
│   ├── generate-art-assets.mjs  ← placeholder botanicals, favicon, monogram
│   ├── generate-og.mjs          ← 1200×630 social card
│   ├── optimize-images.mjs      ← real photos → WebP + config snippets
│   ├── mock-rsvp-server.mjs     ← local POST endpoint for E2E
│   ├── test-rsvp.mjs            ← POST a labelled test row to a real /exec
│   ├── e2e-journey.mjs          ← full guest journey (Playwright)
│   └── screenshot.mjs
├── public/
│   ├── images/hero.webp, og-image.jpg, monogram.png
│   ├── images/gallery/*.webp    ← 6 illustrated placeholders
│   ├── favicon.svg, apple-touch-icon.png
├── .github/workflows/deploy.yml ← Pages build + deploy
├── vite.config.ts               ← base normalisation + build-time OG/JSON-LD
├── index.html                   ← static shell with placeholder meta
├── OPEN-ITEMS.md                ← blockers and pending checklist
├── PROJECT-CONTEXT.md           ← this file
└── README.md                    ← setup, deployment, manual checklist
```

---

## 6. Content configuration (`src/config/wedding.ts`)

Everything guest-facing is here. Current sample values:

| Field | Current value |
|---|---|
| Couple | Abinaya (bride) & Mukesh (groom), `order: "bride-first"` |
| Wedding | `2027-02-12T09:30:00+05:30`, Friday 12 February 2027, 9:30 AM |
| City / venue | Chennai, India — The Amrita Mandapam, Aranya Garden Estate |
| Events | Engagement 11 Feb, Wedding 12 Feb, Reception 13 Feb |
| RSVP deadline | label `20 January 2027`, ISO `2027-01-20T23:59:59+05:30` |
| Max attendees | 10 (`wedding.rsvp.maxAttendees`) |
| Monogram | `A & M` |
| Hashtag | `#AbinayaWedsMukesh` |
| SEO site URL | placeholder; production value comes from `VITE_SITE_URL` |
| Music | disabled, no audio file bundled |

Parents/family names (`Raghavan`, `Viswanathan`), phone numbers
(`+91 98400 000xx`), addresses and the six gallery images are still samples.

**Coupling to remember:** `CONFIG.MAX_ATTENDEES` in `apps-script/Code.gs` must
match `wedding.rsvp.maxAttendees`. Both are 10. The server clamps whatever the
browser sends.

---

## 7. RSVP architecture

### Frontend (`src/lib/rsvp.ts`, `src/components/Rsvp.tsx`)

- Endpoint resolution: `VITE_RSVP_ENDPOINT` first, then
  `wedding.rsvp.endpoint`. Empty means **demo mode**.
- Demo mode validates and stores the last submission in `localStorage`, shows a
  visible demo notice, and never pretends it reached the family.
- Fields: name (required), mobile (optional), Accept/Decline, attendee stepper
  when accepting, message. Honeypot field + fill-time trap.
- Client guards: same name+phone blocked for 45 days on that device; 45-second
  cooldown between attempts; length caps; accessible inline errors.
- Payload: `version`, `name`, `phone`, `attending`, `attendees`, `message`,
  `submittedAt`, `inviteUrl`, `website` (honeypot), `elapsedMs`.
- Storage keys: `abinaya-wedding:last-rsvp`, `abinaya-wedding:last-rsvp-at`.

### Backend (`apps-script/Code.gs`)

- Appends to a private Sheet named by `CONFIG.SHEET_NAME` (`RSVPs`), creates the
  `Summary` sheet, writes reference IDs (`RSVP-...`), IST timestamps.
- Server-side validation mirrors the client, clamps attendees to
  `MAX_ATTENDEES`, strips formula-leading characters, caps lengths.
- Honeypot + time trap (`MIN_FILL_MS` 2500).
- Duplicate detection: `CacheService` for ~3 minutes plus a scan of the latest
  500 sheet rows.
- Rate limits: 5/hour per name+phone fingerprint, 240/hour global.
- `LockService` around writes.
- Optional `NOTIFY_EMAIL` (blank/disabled).
- `setup()` creates sheets/headers/sample row and shows deployment next steps.
- Manifest: web app executes as the deploying user, access **Anyone**.

### Endpoint setup (not done yet)

1. Create a private Google Sheet.
2. Extensions → Apps Script, paste `apps-script/Code.gs` + `appsscript.json`.
3. Run `setup()` once; delete the sample row.
4. Deploy → New deployment → Web app → Execute as **Me**, access **Anyone**.
5. Copy the `/exec` URL.
6. GitHub → Settings → Secrets and variables → Actions → Variables → new
   variable `RSVP_ENDPOINT` = that URL.
7. Re-run the Pages workflow.
8. Prove it: `npm run test:rsvp -- "https://script.google.com/macros/s/…/exec"`,
   confirm the `TEST RSVP …` row, then delete it.

### Honest security limits

The endpoint is public because guests have no accounts. Honeypot, time trap,
validation, dedupe, throttling, locking and formula-injection guards reduce
abuse but **cannot make it spam-proof**. Apps Script does not expose caller IPs,
so throttling keys on name+phone, which an attacker can vary. Quotas can be
drained. If abused: archive the deployment, create a new one, update
`RSVP_ENDPOINT`, clean the Sheet. The site can only append; it cannot read the
Sheet or expose other guests.

---

## 8. Deployment

### How it works

`.github/workflows/deploy.yml` runs on every push to `main` and on manual
dispatch. It:

1. checks out, sets up Node 22 with npm cache, runs `npm ci`;
2. runs `actions/configure-pages@v5` to read `base_url` and `base_path`;
3. builds with `VITE_RSVP_ENDPOINT` (repo variable/secret),
   `VITE_SITE_URL=base_url`, `VITE_BASE_PATH=base_path`;
4. uploads `dist/` and deploys with `actions/deploy-pages@v4`.

**Pages settings:** Source = **GitHub Actions**. There is **no folder to
select** and no `docs/` build output to commit. The "Browse all workflows /
Create your own" screen under Settings → Pages is only GitHub's starter-template
gallery — ignore it.

**Run manually:** Actions tab → left sidebar **Deploy to GitHub Pages** →
**Run workflow**. If only "Get started with GitHub Actions" shows, the workflow
has not been detected yet or you are on the wrong tab.

### Known failure that is not a code bug

The first two runs failed at `actions/configure-pages` with:

```
Get Pages site failed. Please verify that the repository has Pages enabled ...
Error: Not Found
```

Cause: Pages was not enabled when the run started. Fix: enable Pages (Source:
GitHub Actions) and re-run. Do not "fix" the YAML for this.

### Custom domain / rename

- `VITE_BASE_PATH` comes from `actions/configure-pages`, so renaming the repo
  adapts automatically.
- `VITE_SITE_URL` must be the full public origin + repo path, no trailing slash.
  OG and canonical URLs are built by concatenation.
- For a custom domain, set `VITE_SITE_URL` explicitly and keep the base path `/`.

### Build-time metadata

`vite.config.ts` injects canonical, OG, Twitter and JSON-LD tags from
`wedding.ts` at build time because WhatsApp/iMessage crawlers do not run JS.
Changing names, dates or the hero image requires a **rebuild and re-share**;
previews are cached aggressively. Append `?v=2` to bust a stale preview.

---

## 9. Commands

```bash
npm install
npm run dev                 # http://localhost:5173/
npm run dev -- --host       # test on a phone over LAN

npm run typecheck
npm run build
npm run preview

# Full guest journey against the local mock endpoint
npm run mock:rsvp           # terminal 1 → http://127.0.0.1:8787
VITE_RSVP_ENDPOINT=http://127.0.0.1:8787 \
VITE_SITE_URL=http://127.0.0.1:4173 npm run build
npm run preview -- --port 4173 --host 127.0.0.1   # terminal 2
npm run test:e2e            # terminal 3

npm run test:rsvp -- "https://script.google.com/macros/s/…/exec"
npm run images              # optimise originals from ./photos → WebP
npm run og                  # regenerate public/images/og-image.jpg
npm run assets              # regenerate placeholder art, favicon, monogram
npm run verify              # typecheck + build
```

Local env for a production-like build:

```bash
VITE_SITE_URL=https://balajiBT94.github.io/marriage-template \
VITE_BASE_PATH=/marriage-template/ \
npm run build
```

`.env.example` documents `VITE_RSVP_ENDPOINT`, `VITE_SITE_URL`,
`VITE_BASE_PATH`. `.env` is gitignored. Never commit it.

---

## 10. Remaining work, in order

1. **Replace sample content** in `src/config/wedding.ts`: real date/time,
   venues and addresses, event notes, RSVP deadline, family/parent names,
   contact names and phone numbers, share message, hashtag, SEO description.
2. **Add real photographs**: put originals in `photos/`, run `npm run images`,
   paste generated entries into `wedding.gallery.photos`, replace
   `public/images/hero.webp`, then `npm run og`. Review alt text.
3. **Deploy the real RSVP backend** (section 7) and add `RSVP_ENDPOINT`.
   Re-run the workflow. Confirm the site is no longer in demo mode.
4. **Test the deployed RSVP for real**: `npm run test:rsvp`, confirm the test
   row, delete it, then submit one real response from a phone and check Summary.
5. **Phone pass** on iPhone Safari and Android Chrome: intro, gallery swipe,
   RSVP keyboard, native share, WhatsApp preview, slow network, reduced motion.
6. **Decide on indexing.** Currently `robots: index, follow`. For privacy, set
   `noindex, nofollow` before sharing widely; WhatsApp previews still work.
7. **Optional music**: add a licensed instrumental to `public/audio/`, set
   `wedding.theme.music.enabled/src/title`. Tap-only; never autoplay.
8. **Optional**: rebuild the OG image after any name/photo change.

Detailed checklist: [`OPEN-ITEMS.md`](OPEN-ITEMS.md).

---

## 11. Decisions already made (do not relitigate without the user)

- Free hosting only: GitHub Pages + Apps Script + private Google Sheet.
- No guest login, no database, no third-party form service.
- RSVP duplicate prevention is best-effort, not identity-based; guests who must
  change a reply contact the family, who edit the Sheet.
- Names render as **Abinaya & Mukesh** only — no surnames.
- Sample wedding: 12 February 2027, Chennai; events 11–13 February.
- Placeholder art is generated locally, not stock photography.
- No autoplay audio.
- Static OG metadata is injected at build time, not client-side.
- Dark/muted palette values were adjusted for contrast: muted `#6b6055`, sage
  `#5f7058`; body/field font weight 400.

---

## 12. Resuming in a fresh chat

Paste this as the first message:

> Read `PROJECT-CONTEXT.md` and `OPEN-ITEMS.md` in this repository first. The
> site is live at https://balajiBT94.github.io/marriage-template/ but RSVP is
> still in demo mode. Today I want to: **<your task>**. Do not claim the real
> Google Apps Script RSVP has been tested unless we actually deploy and test it.

Then:

```bash
cd /Users/aswinipula/Abi-marriage
git pull
npm install
npm run dev
```

Useful facts for the new session:

- Remote: `origin` → `https://github.com/balajiBT94/marriage-template.git`,
  branch `main`, deploys automatically on push.
- The repo is public; `git push` works through the machine's credential helper.
  No token is stored in the project.
- A stale dev server may still be listening on `localhost:5173`; check before
  starting another.
- `dist/` is gitignored. Never commit or hand-deploy it.
- Verification baseline: `npm run typecheck` and `npm run build` must pass
  before any push.

### Definition of done for the RSVP milestone

- `/exec` URL set as `RSVP_ENDPOINT`.
- Live site shows no demo notice.
- `npm run test:rsvp` creates exactly one labelled row.
- Test row deleted.
- One real phone submission appears in the Sheet with correct attendee count.
- Duplicate submission is rejected.
- Summary totals update.
- No secret or Sheet ID committed.
