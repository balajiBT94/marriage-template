# Open items & limitations

Last updated: 5 December 2026
Project: Abinaya & Mukesh digital wedding invitation
Repository: https://github.com/balajiBT94/marriage-template
Pushed to `main`: 5 December 2026 (initial commit `167b923`; live deploy from
`3367cbd`). Full handover brief: [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md).

This file is the running checklist for the next working session. It records
what is finished, what is intentionally placeholder, what could not be verified,
and the order in which to tackle the rest.

> **Start here for full context:** [`PROJECT-CONTEXT.md`](PROJECT-CONTEXT.md).
> It contains the architecture, file map, commands, deployment mechanics,
> decisions and a ready-to-paste prompt for resuming in a fresh chat. This file
> stays focused on the open checklist.

---

## Current status

- The React invitation site is complete and runs locally.
- `npm run typecheck` passes.
- `npm run build` passes, including a GitHub Pages base-path build.
- **GitHub Pages is live:** https://balajiBT94.github.io/marriage-template/
  (deploys automatically on push to `main` via GitHub Actions).
- The RSVP UI is currently hidden (moved to open items). The backend code exists
  but has **not** been tested against a real Google Apps Script endpoint.
- **This pass (reception-only update):** names set to `Abinaya` / `Mukesh` (salutations removed); reception-only content (engagement/wedding/muhurtham removed); venue/location updated to Sri Subramanya Swamy Kalyana Mantapa, Halasuru, Bengaluru with Google Maps directions link; QR card now points to the venue location (and location link/copy added); contacts updated; intro now opens on tap or scroll (smooth transition). RSVP section is hidden/moved to open items.

---

## Blocking / unverified items

### 1. RSVP backend (currently hidden in UI) — not set up or tested

**Why it matters:** this is the only part that can lose real guest replies.

- No Google Sheet or Apps Script deployment exists for this repo yet.
- `VITE_RSVP_ENDPOINT` / the GitHub `RSVP_ENDPOINT` variable is empty, so the
  deployed site would show **demo mode** and save replies only in the browser.
- No real POST has been sent to an Apps Script `/exec` URL from this project.

**Next steps**

- [ ] Follow [`apps-script/README.md`](apps-script/README.md) to create the
      private Sheet and deploy `apps-script/Code.gs`.
- [ ] Run the one-time `setup()` function and delete the sample row.
- [ ] Add the `/exec` URL as the `RSVP_ENDPOINT` repository variable.
- [ ] Redeploy the site and confirm it is **not** in demo mode.
- [ ] Run `npm run test:rsvp -- "https://script.google.com/macros/s/…/exec"`.
- [ ] Confirm the `TEST RSVP …` row exists in the Sheet, then delete it.
- [ ] Submit one real response from a phone and confirm the Summary totals.

### 2. GitHub Pages deployment — done, phone check pending

Pages is enabled with **Source: GitHub Actions** and the repository is public.
No folder needs to be selected: the workflow builds the site and uploads
`dist/`.

- Live URL: https://balajiBT94.github.io/marriage-template/
- Workflow: `.github/workflows/deploy.yml`, runs automatically on every push to
  `main`, and can be started manually from **Actions → Deploy to GitHub Pages →
  Run workflow**.
- Note: the first two runs failed at `actions/configure-pages` with
  `Get Pages site failed` because Pages was not enabled yet. Enabling Pages and
  re-running fixed it. If Pages is ever disabled and re-enabled, just re-run the
  workflow; this is not a code bug.
- Remaining checks:
  - [ ] Open the deployed URL on a phone and repeat the manual checklist in
        [`README.md`](README.md#manual-checklist-before-sharing).
  - [ ] Test the WhatsApp link preview (OG image may be cached; re-share or
        append `?v=2` to bust the cache).
  - [ ] Confirm the deployed canonical/Open Graph URLs use the real Pages
        origin, not `example.com`. (Verified at deploy time.)
  - [ ] Decide whether to keep `robots: index, follow` before sharing widely.

### 3. Real wedding content is partially updated (reception-only)

Updated in this pass:
- [x] Couple names: Abinaya & Mukesh (salutations removed as requested).
- [x] Reception-only invite (engagement/wedding/muhurtham removed).
- [x] Reception date/time: Friday, 12 March 2027, 7:00 PM onwards (IST).
- [x] Venue/address: Sri Subramanya Swamy Kalyana Mantapa, Halasuru, Lingayana Palya, Jogupalya, Bengaluru, Karnataka 560008.
- [x] Directions link: https://maps.app.goo.gl/yWbwiyVEKntPJJ8z8 (used for directions + QR).
- [x] Parent names updated; contacts updated (Bride's family 9790754897, Groom's family 9742887790).
- [x] Intro opens on tap or scroll.

Still needs confirmation / content:
- [ ] Confirm the year is 2027 (12 March 2027 is a Friday; 12 March 2026 was a Thursday).
- [ ] Confirm whether to show explicit family names (currently "Bride's family" / "Groom's family").
- [ ] Share message, hashtag and SEO description — review/finalise.
- [ ] Hero image and gallery photographs (still illustrated placeholders).
- [ ] Decide final RSVP deadline/wording once RSVP is enabled.

### 4. Photographs are illustrated placeholders

- `public/images/hero.webp` and `public/images/gallery/*.webp` are generated
  botanical artwork, not photographs of the couple.
- The gallery is designed for real photos but currently shows “Illustrated …”
  alt text.
- [ ] Put originals in `photos/`, run `npm run images`, and paste the printed
      entries into `wedding.gallery.photos`.
- [ ] Replace `public/images/hero.webp` with a portrait-friendly real photo
      (roughly 3:4 or 4:5).
- [ ] Re-run `npm run og` so the social preview uses the new hero image.
- [ ] Review alt text for each real photograph.

---

## Known limitations

### RSVP endpoint security

The Apps Script endpoint is public because guests have no accounts. The script
adds a honeypot, a time trap, server validation, attendee clamping, duplicate
checks, per-guest/global rate limits, `LockService`, and formula-injection
protection. These reduce abuse but **cannot make a public endpoint spam-proof**.

- Apps Script does not expose the caller IP, so throttling is keyed on guest
  name + phone.
- A determined attacker can vary those values.
- Apps Script consumer quotas (roughly 20,000 URL fetches/day) could be hit by a
  sustained attack.
- If abused: archive the deployment, create a new one, update
  `RSVP_ENDPOINT`, and clean the Sheet.
- The website can only append; it cannot read the Sheet or expose other guests.

### Duplicate / correction behaviour

- The client blocks a repeat submission for the same name + phone for 45 days
  on that device.
- The server also scans the recent Sheet rows (last 500) so a cache reset or
  browser reload does not create a second row.
- Guests who need to change a reply are told to contact the family. The family
  edits the Sheet directly. There is no self-service edit link.
- If you want guests to update their own RSVP, that is a new feature: add a
  reference-based lookup/update flow with a separate authenticated design.

### Content/config coupling

- Couple names, dates, venues, contacts and most wording are in
  [`src/config/wedding.ts`](src/config/wedding.ts).
- Some structural microcopy is still inside components (for example section
  intros and labels). It is design copy, not wedding data, but it is not
  config-driven.
- `CONFIG.MAX_ATTENDEES` in `apps-script/Code.gs` must be kept in sync with
  `wedding.rsvp.maxAttendees`. Both are currently 10.
- The site supports one bride/one groom shape. A different family structure
  would need type/component edits.

### Music

- The optional music control is disabled and no audio file is bundled.
- If enabled, it must only start after an explicit tap (the component already
  does this). Do not add autoplay.
- [ ] Add a licensed instrumental to `public/audio/` and set
      `wedding.theme.music.enabled/src/title`.

### Search indexing / privacy

- The page currently has `robots: index, follow`. This is a public invitation,
  but the sample content should not be indexed before replacement.
- If the family wants the invitation kept out of search results, add
  `noindex, nofollow` before sharing — note that WhatsApp previews still work.
- No analytics, cookies or tracking pixels are used.

### Browser / device testing

- Playwright uses local desktop Chrome with mobile viewports; it is not a
  substitute for real iOS Safari and Android Chrome testing.
- [ ] Test the deployed link on at least one iPhone and one Android phone:
      intro, gallery swipe, RSVP keyboard, share sheet, WhatsApp preview.
- [ ] Test with reduced motion enabled.
- [ ] Test with a slow connection and lazy-loaded gallery images.

---

## Decisions

- **No surnames:** `couple.bride.fullName` and `couple.groom.fullName` are
  intentionally just `Abinaya` and `Mukesh`. Parent/family sample names remain
  placeholders until the real details are supplied.
- **Free hosting only:** GitHub Pages + Google Apps Script + private Google
  Sheet. No Firebase/Supabase/paid backend.
- **No guest login:** RSVP is name + optional phone + attendance + attendee
  count + message. Duplicate prevention is best-effort, not identity-based.
- **Sample date:** 12 February 2027, Chennai. Sample events are 11–13 February.
- **Placeholder art:** generated locally with `npm run assets`; real photos
  replace it later.
- **No autoplay audio.**
- **Static social metadata:** OG/canonical tags are injected at build time
  because WhatsApp and iMessage crawlers do not run JavaScript. Changing names,
  dates or the hero image requires a rebuild and a fresh share to refresh the
  cached preview.

---

## Useful commands

```bash
npm install
npm run dev                 # local preview

npm run typecheck
npm run build
npm run preview

npm run mock:rsvp           # terminal 1: local-only RSVP endpoint
# terminal 2: build with VITE_RSVP_ENDPOINT=http://127.0.0.1:8787
# terminal 3:
npm run test:e2e

npm run test:rsvp -- "https://script.google.com/macros/s/…/exec"
npm run images              # optimise real photos from ./photos
npm run og                  # regenerate public/images/og-image.jpg
npm run assets              # regenerate placeholder artwork/favicons
```

---

## Suggested pickup order

1. Replace all sample wedding content in `src/config/wedding.ts`.
2. Add real photographs and regenerate the OG image.
3. Create and test the Google Sheet + Apps Script endpoint.
4. Enable GitHub Pages and confirm the production deployment.
5. Run the manual phone/WhatsApp checklist.
6. Decide whether the site should be `noindex`.
7. Only then share the link with guests.
