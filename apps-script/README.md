# RSVP backend — Google Apps Script + a private Google Sheet

This folder contains the small backend that receives RSVPs from the invitation
site and appends them to a Google Sheet only you can open. There is no paid
service, no Firebase, no Supabase, and no database to maintain.

> **Before you start:** the sample rows and the sample wedding details in this
> repository are fictional. Replace them using the main README before sharing
> the invitation.

---

## 1. Create the spreadsheet

1. Open [Google Sheets](https://sheets.google.com) and create a blank
   spreadsheet. Name it something private, e.g. `Abinaya & Mukesh — RSVP`.
2. **Do not** share this spreadsheet with "Anyone with the link". Only the
   couple and the two families should have access.

## 2. Add the Apps Script

1. In the spreadsheet: **Extensions → Apps Script**.
2. Delete the default `myFunction` code.
3. Paste everything from [`Code.gs`](./Code.gs).
4. Open **Project Settings** (the gear icon) and make sure the time zone is
   `Asia/Kolkata` (or edit `CONFIG.TIME_ZONE`).
5. Optional: paste [`appsscript.json`](./appsscript.json) over the manifest
   using **Project Settings → Show “appsscript.json” manifest file**. The
   manifest already sets `Asia/Kolkata` and the anonymous web-app access.
6. Save the project (`⌘S` / `Ctrl+S`).

## 3. Run the one-time setup

1. In the Apps Script editor, choose the `setup` function in the toolbar
   dropdown and click **Run**.
2. Google asks for permission the first time. Choose your account, click
   **Advanced → Go to … (unsafe)** if shown, and allow access to Sheets and
   (optionally) Mail.
   This is normal for a personal Apps Script project; the script only touches
   the spreadsheet it is bound to.
3. You should see an alert saying the RSVP setup is complete. The spreadsheet
   now contains:
   - **Summary** — live totals (responses, accepting families, confirmed
     guests, declined).
   - **RSVPs** — one row per submission, with a timestamp, name, phone,
     attendance, attendee count, message and reference.
4. Delete the `SAMPLE — delete this row` row from **RSVPs** before sharing the
   link.

> The formulas in **Summary** use `COUNTA`, `COUNTIF` and `SUMIF`, so they
> update automatically as replies arrive. Do not sort or filter the `RSVPs`
> sheet in a way that moves the header row.

> **Keep the limit in sync:** if you change `wedding.rsvp.maxAttendees` in the
> site config, change `CONFIG.MAX_ATTENDEES` in `Code.gs` to the same number
> and redeploy. The server always clamps the browser's value.

## 4. Deploy the web app

1. Click **Deploy → New deployment**.
2. Select type **Web app**.
3. Fill in:
   - **Description:** `Wedding RSVP v1`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
4. Click **Deploy**, then **Authorize access** if prompted.
5. Copy the **Web app URL** — it ends in `/exec`, for example:
   `https://script.google.com/macros/s/AKfycb…/exec`

This URL is safe to publish in the invitation. It can only append rows; it
cannot read the sheet or return other guests' data.

### Updating the script later

After editing `Code.gs`:

1. **Deploy → Manage deployments**.
2. Click the edit (pencil) icon on the existing web app.
3. Choose **New version**, then **Deploy**.
4. The `/exec` URL stays the same.

If you create a *new* deployment instead, you get a new URL and must update
the site's `RSVP_ENDPOINT` variable.

## 5. Connect the site

Add the `/exec` URL to the repository as a GitHub Actions **repository
variable**:

**Settings → Secrets and variables → Actions → Variables → New repository
variable**

- Name: `RSVP_ENDPOINT`
- Value: the full `/exec` URL

Then push to `main` (or run the **Deploy to GitHub Pages** workflow manually).
The site is rebuilt with the endpoint baked in.

For local testing, create `.env.local`:

```bash
VITE_RSVP_ENDPOINT=https://script.google.com/macros/s/AKfycb…/exec
```

Restart `npm run dev` after changing it. If the variable is empty, the site
stays in **demo mode** and stores responses in the browser only — useful for
designing, never for collecting real replies.

## 6. Test the deployed endpoint

From the project root:

```bash
npm run test:rsvp -- "https://script.google.com/macros/s/AKfycb…/exec"
```

The script sends one clearly labelled `TEST RSVP …` row, prints the response,
and tells you to confirm it in the sheet. Delete the test row afterwards.

You can also test by hand:

```bash
curl -X POST "https://script.google.com/macros/s/AKfycb…/exec" \
  -H "Content-Type: text/plain;charset=utf-8" \
  --data '{"name":"TEST RSVP CLI","phone":"+91 98400 00000","attending":"yes","attendees":2,"message":"delete me","website":"","elapsedMs":7000}'
```

A healthy response looks like:

```json
{"ok":true,"reference":"RSVP-XXXXXX-XXXXX"}
```

If you get an HTML page instead, the deployment is still asking for a login.
Check **Deploy → Manage deployments → Who has access = Anyone** and redeploy.

## 7. What the script protects against

| Protection | How it works |
| --- | --- |
| Honeypot | A hidden `website` field. If filled, the request looks successful but writes nothing. |
| Time trap | Rejects forms completed in under 2.5 seconds (a soft signal, not proof). |
| Server validation | Re-checks name, attendance, phone length, attendee count and message length. Browser-supplied attendee counts are clamped to 1–10. |
| Formula injection | Prefixes names/messages starting with `=`, `+`, `-`, `@` with an apostrophe so Sheets never evaluates them. |
| Duplicate window | The same name + phone is rejected from the cache for 3 minutes, and the script also scans the recent rows of the sheet, so a reload or cleared cache does not create a second row. |
| Per-guest rate limit | At most 5 submissions per name + phone per hour. |
| Global safety valve | At most 240 submissions per hour across the whole site. |
| Lock | `LockService` serialises writes so two simultaneous submissions cannot corrupt the sheet. |
| Notifications | Optional email per RSVP; set `CONFIG.NOTIFY_EMAIL`. Mail quotas apply. |

### Honest limitations

- The endpoint is **public**. Anyone who finds the URL can send data, just like
  any unauthenticated form. The honeypot and limits reduce casual abuse; they
  cannot make a public endpoint spam-proof.
- Apps Script does **not** expose the caller's IP, so throttling is keyed on the
  name and phone supplied by the guest. A determined attacker can vary them.
- Apps Script quotas apply per account (currently roughly 20,000 URL fetches
  per day on consumer accounts). A wedding will not approach this, but a
  sustained attack could.
- If abuse does happen: open **Deploy → Manage deployments**, archive the
  deployment, create a new one, and update `RSVP_ENDPOINT`. Then clean up the
  sheet.
- The sheet is the admin dashboard. Keep it private; never publish it or give
  it a public link.

## 8. Troubleshooting

| Symptom | Likely cause / fix |
| --- | --- |
| Site says “Preview mode” | `VITE_RSVP_ENDPOINT` / `RSVP_ENDPOINT` is missing or the build was not rerun. |
| Browser shows a CORS error | The deployment is not set to **Anyone**, or you are POSTing JSON with a `Content-Type: application/json` header. The site deliberately uses `text/plain` to avoid a preflight. |
| HTML login page instead of JSON | Web app access is not **Anyone**; redeploy. |
| `DUPLICATE` on a legitimate correction | Ask the family to edit the row in the sheet, or wait 3 minutes and retry. |
| `THROTTLED` | More than 5 attempts for the same name + phone in an hour. |
| `BUSY` | The global hourly safety limit was reached. Investigate before raising it. |
| Emails not arriving | `NOTIFY_EMAIL` is blank, or the Mail quota is exhausted. The row is still saved. |
| Script error after copying | Make sure the script is bound to the spreadsheet (**Extensions → Apps Script** from inside the sheet), not a standalone script. |
