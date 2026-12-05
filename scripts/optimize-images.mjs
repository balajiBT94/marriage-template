/**
 * Optimise the couple's real photographs into WebP for the gallery.
 *
 * 1. Put original JPG / PNG files in ./photos/
 * 2. Run: npm run images
 * 3. Copy the printed config snippets into src/config/wedding.ts
 *
 * Photos are resized to a maximum of 1600px wide and a 800px-wide variant is
 * created for phones. Originals stay local and are ignored by git.
 */
import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE = path.resolve("photos");
const OUT = path.resolve("public/images/gallery");

await mkdir(SOURCE, { recursive: true });
await mkdir(OUT, { recursive: true });

const files = (await readdir(SOURCE)).filter((file) => /\.(jpe?g|png|webp|tiff?)$/i.test(file));

if (files.length === 0) {
  console.log(`No source photographs found in ${SOURCE}`);
  console.log("Add JPG/PNG files there, then run `npm run images` again.");
  process.exit(0);
}

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "photograph";

const snippets = [];

for (const file of files.sort()) {
  const source = path.join(SOURCE, file);
  const slug = slugify(file);
  const fullPath = path.join(OUT, `${slug}.webp`);
  const smallPath = path.join(OUT, `${slug}-800.webp`);
  const input = sharp(await readFile(source)).rotate();
  const metadata = await input.metadata();
  const width = metadata.width || 1600;
  const height = metadata.height || 1200;
  const targetWidth = Math.min(1600, width);
  const targetHeight = Math.round((height / width) * targetWidth);

  await input
    .resize(targetWidth, null, { withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toFile(fullPath);

  await sharp(await readFile(source))
    .rotate()
    .resize(Math.min(800, width), null, { withoutEnlargement: true })
    .webp({ quality: 78, effort: 5 })
    .toFile(smallPath);

  const orientation =
    targetWidth > targetHeight * 1.15
      ? "landscape"
      : targetHeight > targetWidth * 1.15
        ? "portrait"
        : "square";

  snippets.push(`    {
      src: "/images/gallery/${slug}.webp",
      srcSet: "/images/gallery/${slug}-800.webp 800w, /images/gallery/${slug}.webp ${targetWidth}w",
      alt: "Describe this photograph for screen readers",
      caption: "A short caption",
      orientation: "${orientation}",
      width: ${targetWidth},
      height: ${targetHeight},
    },`);

  console.log(`✓ ${file} → ${path.relative(process.cwd(), fullPath)} (${targetWidth}×${targetHeight})`);
}

console.log("\nPaste these entries into wedding.gallery.photos:\n");
console.log(snippets.join("\n"));
console.log("\nTip: keep the first 2–3 photographs as eager/high priority and lazy-load the rest (the gallery does this automatically).");
