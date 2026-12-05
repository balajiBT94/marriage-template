/**
 * Renders the 1200×630 social preview card (Open Graph / WhatsApp).
 * The output is committed to public/images/og-image.jpg, so this script is
 * only needed when the couple's names or date change.
 *
 * Requirements: Google Chrome (or set CHROME_PATH) and npm install.
 * Usage: npm run og
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { build } from "esbuild";
import { chromium } from "playwright-core";

const ROOT = path.resolve(".");
const TMP = path.join(ROOT, ".tmp");

await mkdir(TMP, { recursive: true });

// Bundle the TypeScript config so this script always matches the real names.
await build({
  entryPoints: [path.join(ROOT, "src/config/wedding.ts")],
  bundle: true,
  format: "esm",
  platform: "node",
  outfile: path.join(TMP, "wedding-config.mjs"),
});
const { wedding } = await import(pathToFileURL(path.join(TMP, "wedding-config.mjs")).href);

const b64 = async (file, mime) =>
  `data:${mime};base64,${(await readFile(file)).toString("base64")}`;

const hero = await b64(path.join(ROOT, "public/images/hero.webp"), "image/webp");
const cormorant500 = await b64(
  path.join(ROOT, "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2"),
  "font/woff2",
);
const cormorantItalic = await b64(
  path.join(ROOT, "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-italic.woff2"),
  "font/woff2",
);
const jost = await b64(
  path.join(ROOT, "node_modules/@fontsource/jost/files/jost-latin-400-normal.woff2"),
  "font/woff2",
);

const { bride, groom, order } = wedding.couple;
const [firstPerson, secondPerson] = order === "groom-first" ? [groom, bride] : [bride, groom];
const first = firstPerson.firstName;
const second = secondPerson.firstName;
const monogram = wedding.theme.monogram;

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face { font-family: "Cormorant"; src: url("${cormorant500}") format("woff2"); font-weight: 500; font-style: normal; }
  @font-face { font-family: "Cormorant"; src: url("${cormorantItalic}") format("woff2"); font-weight: 400; font-style: italic; }
  @font-face { font-family: "Jost"; src: url("${jost}") format("woff2"); font-weight: 400; font-style: normal; }
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body {
    background: #f8f3ea;
    background-image:
      radial-gradient(ellipse at 14% 8%, rgba(255,251,243,.95), transparent 55%),
      radial-gradient(ellipse at 86% 90%, rgba(223,229,217,.6), transparent 52%);
    color: #332c26;
    font-family: "Jost", sans-serif;
    position: relative;
    -webkit-font-smoothing: antialiased;
  }
  .frame { position: absolute; inset: 28px; border: 1px solid rgba(176,139,82,.55); }
  .frame::after { content: ""; position: absolute; inset: 10px; border: 1px solid rgba(176,139,82,.22); }
  .grain { position: absolute; inset: 0; opacity: .25; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='.08'/%3E%3C/svg%3E"); }
  .content { position: relative; z-index: 2; height: 100%; display: grid; grid-template-columns: 1.2fr .8fr; align-items: center; padding: 80px 86px; }
  .eyebrow { font-size: 12px; letter-spacing: .34em; text-transform: uppercase; color: #80613a; display: flex; align-items: center; gap: 12px; }
  .eyebrow::before { content: ""; width: 30px; height: 1px; background: rgba(176,139,82,.65); }
  h1 { margin: 22px 0 0; font-family: "Cormorant", Georgia, serif; font-weight: 500; font-size: 126px; line-height: .88; letter-spacing: -.045em; }
  h1 em { font-style: italic; font-size: .52em; color: #b08b52; margin: 0 .06em; }
  .date { margin-top: 30px; display: flex; align-items: center; gap: 16px; font-size: 12px; letter-spacing: .26em; text-transform: uppercase; color: #6b6055; }
  .date span.dot { width: 3px; height: 3px; border-radius: 50%; background: #b08b52; }
  .rule { width: 220px; height: 1px; margin-top: 26px; background: linear-gradient(90deg, #b08b52, rgba(176,139,82,.1)); }
  .hash { margin-top: 20px; font-family: "Cormorant", Georgia, serif; font-style: italic; font-size: 24px; color: #80613a; }
  .right { display: flex; justify-content: center; align-items: center; }
  .archWrap { position: relative; width: 312px; height: 432px; }
  .archWrap::before { content: ""; position: absolute; inset: -9px; border: 1px solid rgba(176,139,82,.42); border-radius: 156px 156px 0 0; }
  .arch { width: 100%; height: 100%; border-radius: 156px 156px 0 0; overflow: hidden; border: 1px solid rgba(176,139,82,.6); padding: 5px; background: #ecdec8; }
  .arch img { width: 100%; height: 100%; object-fit: cover; border-radius: 150px 150px 0 0; display: block; }
  .monogram { position: absolute; left: 50%; bottom: 22px; transform: translateX(-50%); width: 56px; height: 56px; border-radius: 50%; border: 1px solid rgba(253,251,246,.65); background: rgba(51,44,38,.28); color: #fdfbf6; display: grid; place-items: center; font-family: "Cormorant", Georgia, serif; font-size: 17px; letter-spacing: .04em; backdrop-filter: blur(3px); }
  .venue { margin-top: 16px; font-size: 10px; letter-spacing: .24em; text-transform: uppercase; color: rgba(107,96,85,.8); text-align: center; }
  .flower { position: absolute; z-index: 1; opacity: .5; color: #b08b52; }
  .flower.a { left: -24px; top: 90px; width: 180px; }
</style>
</head>
<body>
  <div class="grain"></div>
  <div class="frame"></div>
  <svg class="flower a" viewBox="0 0 200 280" fill="none" stroke="currentColor" stroke-width="1.2">
    <path d="M8 272C30 214 24 166 60 132c28-26 64-38 108-39"/>
    <path d="M60 132c-5-25-20-45-44-59M60 132c24-21 40-46 46-76"/>
    <ellipse cx="88" cy="91" rx="19" ry="8" transform="rotate(-34 88 91)" fill="currentColor" fill-opacity=".08"/>
    <ellipse cx="38" cy="152" rx="19" ry="8" transform="rotate(23 38 152)" fill="currentColor" fill-opacity=".08"/>
    <ellipse cx="112" cy="139" rx="19" ry="8" transform="rotate(-7 112 139)" fill="currentColor" fill-opacity=".08"/>
  </svg>
  <div class="content">
    <div>
      <div class="eyebrow">The wedding celebration of</div>
      <h1>${first} <em>&amp;</em> ${second}</h1>
      <div class="date">
        <span>${wedding.wedding.weekday}</span><span class="dot"></span>
        <span>${wedding.wedding.longDate}</span><span class="dot"></span>
        <span>${wedding.wedding.city}</span>
      </div>
      <div class="rule"></div>
      <div class="hash">${wedding.theme.hashtag}</div>
    </div>
    <div class="right">
      <div>
        <div class="archWrap">
          <div class="arch"><img src="${hero}" /></div>
          <div class="monogram">${monogram}</div>
        </div>
        <div class="venue">${wedding.wedding.venue}</div>
      </div>
    </div>
  </div>
</body>
</html>`;

const htmlPath = path.join(TMP, "og.html");
await writeFile(htmlPath, html);

const executablePath =
  process.env.CHROME_PATH ||
  (process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : undefined);

const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(350);
const buffer = await page.screenshot({ type: "png" });
await browser.close();

await sharp(buffer)
  .resize(1200, 630)
  .jpeg({ quality: 90, mozjpeg: true })
  .toFile(path.join(ROOT, "public/images/og-image.jpg"));

await rm(path.join(TMP, "og.html"), { force: true });
console.log("✓ public/images/og-image.jpg (1200×630)");
