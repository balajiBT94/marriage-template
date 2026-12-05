import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";

await mkdir(".screens", { recursive: true });
const browser = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const base = process.env.BASE_URL || "http://127.0.0.1:5173";

async function shoot(name, viewport, opts = {}) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: "reduce" });
  const query = opts.query ?? "?intro=0";
  await page.goto(`${base}/${query}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  if (opts.scrollTo) {
    await page.locator(opts.scrollTo).evaluate((el) => el.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(350);
  }
  if (opts.fullPage) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += viewport.height) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(100);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
  }
  await page.screenshot({ path: `.screens/${name}.png`, fullPage: Boolean(opts.fullPage) });
  await context.close();
  console.log("shot", name);
}

await shoot("intro-mobile", { width: 390, height: 844 }, { query: "" });
await shoot("hero-mobile", { width: 390, height: 844 });
await shoot("hero-desktop", { width: 1440, height: 900 });
await shoot("invitation-desktop", { width: 1440, height: 1400 }, { scrollTo: "#invitation" });
await shoot("invitation-mobile", { width: 390, height: 844 }, { scrollTo: "#invitation" });
await shoot("countdown-mobile", { width: 390, height: 844 }, { scrollTo: "#countdown" });
await shoot("events-mobile", { width: 390, height: 844 }, { scrollTo: "#celebrations" });
await shoot("gallery-mobile", { width: 390, height: 844 }, { scrollTo: "#gallery" });
await shoot("rsvp-mobile", { width: 390, height: 844 }, { scrollTo: "#rsvp" });
await shoot("share-mobile", { width: 390, height: 844 }, { scrollTo: "#share" });
await shoot("contacts-mobile", { width: 390, height: 844 }, { scrollTo: "#contact" });
await shoot("footer-desktop", { width: 1440, height: 900 }, { scrollTo: "footer" });
await shoot("mobile-full", { width: 390, height: 844 }, { fullPage: true });
await browser.close();
