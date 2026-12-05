/**
 * End-to-end guest journey against a running preview build and the mock RSVP
 * endpoint. Not part of the production build.
 *
 * Terminal 1: node scripts/mock-rsvp-server.mjs
 * Terminal 2: VITE_RSVP_ENDPOINT=http://127.0.0.1:8787 npm run build && npm run preview
 * Terminal 3: node scripts/e2e-journey.mjs
 */
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const BASE = process.env.E2E_BASE_URL || "http://127.0.0.1:4173";
const CHROME =
  process.env.CHROME_PATH ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

await mkdir(".screens", { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
const consoleErrors = [];
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => consoleErrors.push(String(error)));

const step = (message) => console.log(`• ${message}`);

await page.goto(`${BASE}/?intro=0`, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
step("Landing page loads");

assert.match(await page.locator("h1").first().innerText(), /Abinaya[\s\S]*Mukesh/, "couple names in hero");
for (const id of ["invitation", "countdown", "celebrations", "gallery", "rsvp", "share", "contact"]) {
  assert.equal(await page.locator(`#${id}`).count(), 1, `section #${id} exists`);
}
step("All invitation sections are present");

// Mobile menu
await page.getByRole("button", { name: "Open menu" }).click();
await page.getByRole("dialog", { name: "Menu" }).waitFor();
assert.equal(await page.locator("#mobile-menu").isVisible(), true);
await page.getByRole("button", { name: "Close menu" }).click();
await page.locator("#mobile-menu").waitFor({ state: "detached" });
step("Mobile navigation opens and closes");

// Gallery + lightbox keyboard navigation
await page.locator("#gallery").scrollIntoViewIfNeeded();
await page.getByRole("button", { name: /View photograph/ }).first().click();
const lightbox = page.getByRole("dialog", { name: "Photograph viewer" });
await lightbox.waitFor();
assert.match(await lightbox.innerText(), /01[\s\S]*06/);
await page.keyboard.press("ArrowRight");
await page.waitForTimeout(450);
assert.match(await lightbox.innerText(), /02[\s\S]*06/);
await page.keyboard.press("Escape");
await lightbox.waitFor({ state: "detached" });
step("Gallery lightbox opens, navigates with arrow keys and closes with Escape");

// RSVP validation
await page.locator("#rsvp").scrollIntoViewIfNeeded();
await page.getByRole("button", { name: /Send our RSVP/i }).click();
assert.equal(await page.locator("#rsvp-name-error").isVisible(), true);
assert.match(await page.locator("#rsvp").innerText(), /whether you can join us/i);
step("Empty RSVP is rejected with accessible errors");

// RSVP happy path
await page.locator("#rsvp-name").fill("Playwright Family");
await page.locator("#rsvp-phone").fill("+91 98400 12345");
await page.getByText("Joyfully accepts", { exact: true }).click();
await page.locator("#rsvp-attendees").waitFor();
await page.getByRole("button", { name: "Increase number of attendees" }).click();
await page.getByRole("button", { name: "Increase number of attendees" }).click();
assert.equal(await page.locator("#rsvp-attendees").inputValue(), "3");
await page.locator("#rsvp-message").fill("With love and every blessing. — automated journey test");
await page.waitForTimeout(2800);
await page.getByRole("button", { name: /Send our RSVP/i }).click();
await page.getByRole("heading", { name: /We can’t wait to see you/i }).waitFor({ timeout: 10000 });
assert.match(await page.locator("#rsvp").innerText(), /3 guests will be joining us/i);
assert.match(await page.locator("#rsvp").innerText(), /Reference MOCK-/i);
assert.doesNotMatch(await page.locator("#rsvp").innerText(), /Preview mode/i);
step("RSVP submits to the endpoint and shows a success screen");

// The submission really reached the endpoint.
await page.waitForTimeout(250);
const log = await readFile(".tmp/rsvp-received.jsonl", "utf8");
const record = log
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line))
  .find((entry) => entry.name === "Playwright Family");
assert.ok(record, "RSVP was written by the mock endpoint");
assert.equal(record.attending, "yes");
assert.equal(record.attendees, 3);
step("Endpoint received the correct name, attendance and attendee count");

// Reload and try the same family again: client-side duplicate guard.
await page.reload({ waitUntil: "networkidle" });
await page.locator("#rsvp").scrollIntoViewIfNeeded();
await page.locator("#rsvp-name").fill("Playwright Family");
await page.locator("#rsvp-phone").fill("+91 98400 12345");
await page.getByText("Joyfully accepts", { exact: true }).click();
await page.waitForTimeout(2800);
await page.getByRole("button", { name: /Send our RSVP/i }).click();
await page.getByRole("alert").filter({ hasText: /already/i }).waitFor();
step("Duplicate submission is blocked");

// Share
await page.locator("#share").scrollIntoViewIfNeeded();
await page.getByRole("button", { name: "Copy link" }).first().click();
await page.getByRole("button", { name: "Link copied" }).waitFor();
const clipboard = await page.evaluate(() => navigator.clipboard.readText());
assert.equal(clipboard, "http://127.0.0.1:4173/");
const qr = page.locator('img[alt^="QR code linking"]');
await qr.waitFor();
assert.match(await qr.getAttribute("src"), /^data:image\/png;base64,/);
step("Share link copies correctly and the QR code renders");

// Intro cover opens and remembers the visit.
const introContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
const introPage = await introContext.newPage();
await introPage.goto(`${BASE}/`, { waitUntil: "networkidle" });
const intro = introPage.getByRole("dialog", { name: /Open the wedding invitation/i });
await intro.waitFor();
await introPage.getByRole("button", { name: /Open the invitation of Abinaya & Mukesh/i }).click();
await intro.waitFor({ state: "detached", timeout: 5000 });
assert.equal(await introPage.evaluate(() => sessionStorage.getItem("abinaya-wedding:intro-seen")), "1");
step("Animated invitation cover opens and remembers the visit");
await introPage.screenshot({ path: ".screens/journey-after-intro.png" });
await introContext.close();

// Desktop smoke test
const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await desktop.goto(`${BASE}/?intro=0`, { waitUntil: "networkidle" });
assert.equal(await desktop.locator("header nav").isVisible(), true);
await desktop.locator('a[href="#gallery"]').first().click();
await desktop.waitForFunction(
  () => {
    const el = document.querySelector("#gallery");
    if (!el) return false;
    const top = el.getBoundingClientRect().top;
    return top >= 0 && top < 140;
  },
  null,
  { timeout: 5000 },
);
const galleryTop = await desktop.locator("#gallery").evaluate((el) => el.getBoundingClientRect().top);
assert.ok(galleryTop >= 0 && galleryTop < 140, `section anchored below the header (top=${galleryTop})`);
step("Desktop navigation anchors respect the fixed header");

assert.deepEqual(consoleErrors, [], `console errors: ${consoleErrors.join(" | ")}`);
step("No browser console or page errors");

await browser.close();
console.log("\n✓ Full guest journey passed.\n");
