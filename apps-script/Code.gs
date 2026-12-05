/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  WEDDING RSVP — Google Apps Script endpoint
 * ─────────────────────────────────────────────────────────────────────────────
 *  Receives the RSVP form POST from the invitation site and appends a row to
 *  the private Google Sheet this script is bound to.
 *
 *  Setup: see apps-script/README.md (or the main README).
 *
 *  This endpoint is intentionally public so guests can respond without an
 *  account. That also means it can be discovered and abused. Honeypot fields,
 *  validation, deduplication and throttling reduce casual spam, but a public
 *  App Script endpoint cannot be made completely spam-proof. Keep the Sheet
 *  private, monitor submissions, and redeploy if you ever see abuse.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const CONFIG = {
  SHEET_NAME: "RSVPs",
  TIME_ZONE: "Asia/Kolkata",
  /** Keep in sync with wedding.rsvp.maxAttendees in src/config/wedding.ts. */
  MAX_ATTENDEES: 10,
  MAX_NAME_LENGTH: 80,
  MAX_PHONE_LENGTH: 20,
  MAX_MESSAGE_LENGTH: 600,
  MAX_URL_LENGTH: 500,
  /** A real guest cannot fill the form this quickly. */
  MIN_FILL_MS: 2500,
  /** Reject the same name + phone submitted again within this window. */
  DUPLICATE_WINDOW_SECONDS: 180,
  /** Per name+phone submissions allowed per hour. */
  RATE_LIMIT_PER_FINGERPRINT: 5,
  /** A generous global safety valve. Legitimate weddings stay well below this. */
  RATE_LIMIT_GLOBAL_PER_HOUR: 240,
  /**
   * Optional: receive an email for every RSVP. Leave blank to disable.
   * e.g. "rsvp@example.com". MailApp daily quotas apply.
   */
  NOTIFY_EMAIL: "",
};

const HEADERS = [
  "Timestamp (IST)",
  "Guest / Family Name",
  "Mobile Number",
  "Attendance",
  "Attendees",
  "Message / Blessings",
  "Reference",
  "Client Submitted At",
  "Invitation URL",
];

const ATTEND_YES = "Joyfully accepts";
const ATTEND_NO = "Regretfully declines";

/* -------------------------------------------------------------------------- */
/*  Web app endpoints                                                         */
/* -------------------------------------------------------------------------- */

function doGet() {
  return jsonResponse({
    ok: true,
    service: "wedding-rsvp",
    version: 1,
    message: "RSVP endpoint is live. Submissions must be sent by POST.",
  });
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return failure("No RSVP data was received.", "BAD_REQUEST");
    }

    // Guard against oversized payloads before parsing.
    if (e.postData.contents.length > 8000) {
      return failure("That response is too large to process.", "TOO_LARGE");
    }

    let body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (parseError) {
      return failure("We could not read that response. Please try again.", "BAD_JSON");
    }

    // 1. Honeypot. Pretend it worked so bots do not learn how to bypass it,
    //    but write nothing at all.
    if (typeof body.website === "string" && body.website.trim() !== "") {
      return success("HONEYPOT");
    }

    // 2. The browser measures how long the form was open. This is a soft
    //    signal, not proof — a bot can send any number.
    const elapsedMs = Number(body.elapsedMs);
    if (!Number.isFinite(elapsedMs) || elapsedMs < CONFIG.MIN_FILL_MS) {
      return failure("That was a little too quick. Please try once more.", "TOO_FAST");
    }

    // 3. Validate and normalise. Never trust the browser's attendee count.
    const name = cleanText(body.name, CONFIG.MAX_NAME_LENGTH);
    const phone = cleanText(body.phone, CONFIG.MAX_PHONE_LENGTH);
    const attending = body.attending === "yes" ? "yes" : body.attending === "no" ? "no" : "";
    const message = cleanText(body.message, CONFIG.MAX_MESSAGE_LENGTH);
    const inviteUrl = cleanText(body.inviteUrl, CONFIG.MAX_URL_LENGTH);
    const clientSubmittedAt = cleanText(body.submittedAt, 40);

    if (name.length < 2) {
      return failure("Please share the name we should greet.", "INVALID_NAME");
    }
    if (attending === "") {
      return failure("Please choose whether you can join us.", "INVALID_ATTENDANCE");
    }

    const digits = phone.replace(/[^\d]/g, "");
    if (phone && (digits.length < 7 || digits.length > 15)) {
      return failure("Please enter a valid mobile number.", "INVALID_PHONE");
    }

    let attendees = 0;
    if (attending === "yes") {
      const parsed = Number(body.attendees);
      if (!Number.isFinite(parsed) || Math.floor(parsed) < 1) {
        return failure("Please tell us how many guests are attending.", "INVALID_ATTENDEES");
      }
      attendees = Math.min(CONFIG.MAX_ATTENDEES, Math.max(1, Math.floor(parsed)));
    }

    // 4. Throttling and deduplication. Apps Script does not expose the caller's
    //    IP, so this is keyed on the name + phone supplied by the guest.
    const cache = CacheService.getScriptCache();
    const fingerprint = hashFingerprint(name + "|" + digits);
    const duplicateKey = "dup:" + fingerprint;
    if (cache.get(duplicateKey)) {
      return failure(
        "It looks like this RSVP was already received. Please contact the family if you need to change it.",
        "DUPLICATE",
      );
    }

    const rateKey = "rate:" + fingerprint;
    const rateCount = Number(cache.get(rateKey) || "0");
    if (rateCount >= CONFIG.RATE_LIMIT_PER_FINGERPRINT) {
      return failure("Too many replies from this guest. Please contact the family.", "THROTTLED");
    }

    const globalKey = "rate:global:" + Utilities.formatDate(new Date(), CONFIG.TIME_ZONE, "yyyyMMddHH");
    const globalCount = Number(cache.get(globalKey) || "0");
    if (globalCount >= CONFIG.RATE_LIMIT_GLOBAL_PER_HOUR) {
      return failure("The RSVP service is very busy. Please try again shortly.", "BUSY");
    }

    const lock = LockService.getScriptLock();
    if (!lock.tryLock(10000)) {
      return failure("The RSVP service is busy. Please try again in a moment.", "BUSY");
    }

    try {
      // Re-check inside the lock so two simultaneous requests cannot both pass.
      if (cache.get(duplicateKey)) {
        return failure(
          "It looks like this RSVP was already received. Please contact the family if you need to change it.",
          "DUPLICATE",
        );
      }

      const sheet = getRsvpSheet();

      // The cache expires after a few minutes, so also check the sheet. A
      // wedding has a few hundred rows at most; scanning the recent rows makes
      // duplicate prevention survive cache expiry and page reloads.
      if (hasRecentDuplicate(sheet, name, digits)) {
        cache.put(duplicateKey, "1", CONFIG.DUPLICATE_WINDOW_SECONDS);
        return failure(
          "It looks like this RSVP was already received. Please contact the family if you need to change it.",
          "DUPLICATE",
        );
      }

      const reference = makeReference();
      const timestamp = Utilities.formatDate(
        new Date(),
        CONFIG.TIME_ZONE,
        "dd MMM yyyy, HH:mm:ss",
      );

      sheet.appendRow([
        timestamp,
        sheetSafe(name),
        sheetSafe(phone),
        attending === "yes" ? ATTEND_YES : ATTEND_NO,
        attendees,
        sheetSafe(message),
        reference,
        sheetSafe(clientSubmittedAt),
        sheetSafe(inviteUrl),
      ]);

      // Keep the newest rows comfortably inside the formatted range.
      const lastRow = sheet.getLastRow();
      if (lastRow > 1) {
        sheet.getRange(lastRow, 1, 1, HEADERS.length).setVerticalAlignment("top");
      }

      cache.put(duplicateKey, "1", CONFIG.DUPLICATE_WINDOW_SECONDS);
      cache.put(rateKey, String(rateCount + 1), 3600);
      cache.put(globalKey, String(globalCount + 1), 3600);

      if (CONFIG.NOTIFY_EMAIL) {
        notifyFamily({
          name: name,
          phone: phone,
          attending: attending,
          attendees: attendees,
          message: message,
          reference: reference,
          timestamp: timestamp,
        });
      }

      return success(reference);
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    // Log the real error privately; never return stack traces or sheet details.
    console.error("RSVP submission failed", error);
    return failure("Something went wrong on our side. Please try again, or call the family.", "SERVER_ERROR");
  }
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function success(reference) {
  return jsonResponse({
    ok: true,
    reference: reference === "HONEYPOT" ? "" : reference,
  });
}

function failure(error, code) {
  return jsonResponse({ ok: false, error: error, code: code || "INVALID" });
}

function cleanText(value, maxLength) {
  if (value === null || value === undefined) return "";
  let text = String(value);
  // Strip control characters except newlines and tabs, then normalise.
  text = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  text = text.replace(/\r\n?/g, "\n").trim();
  if (text.length > maxLength) text = text.slice(0, maxLength);
  return text;
}

/**
 * Prevent spreadsheet formula injection when a name or message begins with
 * =, +, -, @ or a tab. Google Sheets would otherwise treat it as a formula.
 */
function sheetSafe(value) {
  const text = String(value == null ? "" : value);
  if (/^[=+\-@\t\r]/.test(text)) return "'" + text;
  return text;
}

function hashFingerprint(value) {
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    value.toLowerCase(),
    Utilities.Charset.UTF_8,
  );
  return digest
    .slice(0, 12)
    .map(function (byte) {
      const n = (byte < 0 ? byte + 256 : byte).toString(16);
      return n.length === 1 ? "0" + n : n;
    })
    .join("");
}

/**
 * Look for the same guest in the most recent rows. This is what makes
 * duplicate prevention survive the short-lived cache and a browser reload.
 */
function hasRecentDuplicate(sheet, name, phoneDigits) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;

  const scanRows = 500;
  const firstRow = Math.max(2, lastRow - scanRows + 1);
  const rows = sheet.getRange(firstRow, 2, lastRow - firstRow + 1, 2).getValues();
  const nameKey = String(name).trim().toLowerCase().replace(/\s+/g, " ");

  for (let i = 0; i < rows.length; i++) {
    const rowName = String(rows[i][0]).trim().toLowerCase().replace(/\s+/g, " ");
    const rowDigits = String(rows[i][1]).replace(/[^\d]/g, "");
    if (rowName === nameKey && rowDigits === phoneDigits) return true;
  }
  return false;
}

function makeReference() {
  const date = Utilities.formatDate(new Date(), CONFIG.TIME_ZONE, "yyMMdd");
  const id = Utilities.getUuid().replace(/-/g, "").slice(0, 5).toUpperCase();
  return "RSVP-" + date + "-" + id;
}

function getRsvpSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error("This script must be bound to the RSVP spreadsheet.");
  }
  let sheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(CONFIG.SHEET_NAME);
    writeHeaders(sheet);
  }
  if (sheet.getLastRow() === 0) writeHeaders(sheet);
  return sheet;
}

function writeHeaders(sheet) {
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setFontColor("#ffffff");
  sheet.getRange(1, 1, 1, HEADERS.length).setBackground("#5f7058");
  sheet.setFrozenRows(1);
  sheet.setColumnWidth(1, 165);
  sheet.setColumnWidth(2, 210);
  sheet.setColumnWidth(3, 145);
  sheet.setColumnWidth(4, 175);
  sheet.setColumnWidth(5, 90);
  sheet.setColumnWidth(6, 360);
  sheet.setColumnWidth(7, 150);
  sheet.setColumnWidth(8, 170);
  sheet.setColumnWidth(9, 260);
}

function notifyFamily(details) {
  try {
    const subject =
      "RSVP — " +
      details.name +
      " — " +
      (details.attending === "yes" ? details.attendees + " attending" : "declined");
    const lines = [
      "New wedding RSVP",
      "",
      "Name: " + details.name,
      "Attendance: " + (details.attending === "yes" ? ATTEND_YES : ATTEND_NO),
      "Attendees: " + (details.attending === "yes" ? details.attendees : 0),
      "Mobile: " + (details.phone || "—"),
      "Received: " + details.timestamp + " IST",
      "Reference: " + details.reference,
      "",
      "Message:",
      details.message || "—",
    ];
    MailApp.sendEmail(CONFIG.NOTIFY_EMAIL, subject, lines.join("\n"));
  } catch (error) {
    // A mail quota or transient failure must not lose the RSVP.
    console.error("RSVP notification email failed", error);
  }
}

/* -------------------------------------------------------------------------- */
/*  One-time setup                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Run this once from the Apps Script editor after pasting the code.
 * It creates the RSVPs and Summary sheets and formats the columns.
 * Google Sheets is the admin interface — there is no public dashboard.
 */
function setup() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error("Open Extensions → Apps Script from inside the RSVP spreadsheet.");
  }

  let sheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(CONFIG.SHEET_NAME);
  writeHeaders(sheet);

  if (sheet.getLastRow() <= 1) {
    sheet.appendRow([
      "12 Feb 2027, 09:30:00",
      "SAMPLE — delete this row",
      "+91 98400 00000",
      ATTEND_YES,
      2,
      "This is a sample row so you can see the format. Delete it before sharing the link.",
      "RSVP-SAMPLE",
      "",
      "",
    ]);
  }

  let summary = spreadsheet.getSheetByName("Summary");
  if (!summary) summary = spreadsheet.insertSheet("Summary", 0);
  summary.clearContents();

  const rows = [
    ["Wedding RSVP — private summary", ""],
    ["", ""],
    ["Total RSVP submissions", '=COUNTA(RSVPs!B2:B)'],
    ["Accepting families", '=COUNTIF(RSVPs!D2:D,"' + ATTEND_YES + '")'],
    ["Confirmed attendees", '=SUMIF(RSVPs!D2:D,"' + ATTEND_YES + '",RSVPs!E2:E)'],
    ["Declined responses", '=COUNTIF(RSVPs!D2:D,"' + ATTEND_NO + '")'],
    ["", ""],
    ["How these are calculated", ""],
    ["Submissions", "Every non-empty guest name in the RSVPs sheet."],
    ["Accepting families", "Rows marked “Joyfully accepts” (one per family response)."],
    ["Confirmed attendees", "The sum of attendees for accepting families."],
    ["Declined", "Rows marked “Regretfully declines”."],
  ];
  summary.getRange(1, 1, rows.length, 2).setValues(rows);
  summary.getRange(1, 1, 1, 2).merge().setFontSize(15).setFontWeight("bold");
  summary.getRange(1, 1, 1, 2).setBackground("#5f7058").setFontColor("#ffffff");
  summary.getRange(3, 1, 4, 2).setFontWeight("bold").setFontSize(12);
  summary.getRange(3, 2, 4, 2).setHorizontalAlignment("center");
  summary.getRange(8, 1, 5, 2).setFontColor("#5f6b62").setFontSize(10);
  summary.setColumnWidth(1, 260);
  summary.setColumnWidth(2, 460);
  summary.setFrozenRows(1);

  // The spreadsheet is the access control: keep it private at the Drive
  // level and only share it with the couple and their families. We do not
  // add sheet-level protection here, because family editors may need to
  // correct a response.

  const message =
    "RSVP setup complete.\n\n" +
    "Next: Deploy → New deployment → Web app. Execute as “Me”, access “Anyone”. " +
    "Copy the /exec URL into VITE_RSVP_ENDPOINT.";
  try {
    SpreadsheetApp.getUi().alert(message);
  } catch (error) {
    // Running from the Apps Script editor can lack a UI context on some
    // accounts; the setup itself has already completed.
    console.log(message);
  }
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Wedding RSVP")
    .addItem("Set up the RSVP sheet", "setup")
    .addToUi();
}
