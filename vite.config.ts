import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { wedding } from "./src/config/wedding";

/**
 * Normalise the GitHub Pages base path. `actions/configure-pages` returns
 * "/<repo>" (no trailing slash), while Vite expects a trailing slash.
 */
function normalizeBase(value?: string): string {
  let base = (value || "/").trim();
  if (!/^https?:\/\//.test(base)) {
    if (!base.startsWith("/")) base = `/${base}`;
    if (!base.endsWith("/")) base = `${base}/`;
  }
  return base;
}

const base = normalizeBase(process.env.VITE_BASE_PATH);

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Injects wedding-specific static metadata at build time. WhatsApp, iMessage
 * and other link-preview crawlers do not execute JavaScript, so these tags
 * must exist in the built HTML.
 */
function weddingMeta(): Plugin {
  return {
    name: "wedding-meta",
    transformIndexHtml(html) {
      const configuredUrl = (
        process.env.VITE_SITE_URL ||
        wedding.seo.siteUrl ||
        ""
      ).trim();
      const siteUrl = (configuredUrl || "https://example.com/our-wedding").replace(/\/+$/, "");
      const canonical = `${siteUrl}/`;
      const ogImage = `${siteUrl}${wedding.seo.ogImage}`;
      const couple = `${wedding.couple.bride.firstName} & ${wedding.couple.groom.firstName}`;
      const weddingEvent = wedding.events.find((event) => event.id === "wedding") ?? wedding.events[0];

      if (!configuredUrl && process.env.NODE_ENV === "production") {
        console.warn(
          "\n[wedding] VITE_SITE_URL is not set. Open Graph URLs will use example.com.\n" +
            "          Set it to your public GitHub Pages / custom domain URL before deploying.\n",
        );
      }

      const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Event",
        name: `The wedding of ${wedding.couple.bride.fullName} & ${wedding.couple.groom.fullName}`,
        description: wedding.seo.description,
        startDate: weddingEvent.startISO,
        endDate: weddingEvent.endISO,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        image: [ogImage],
        url: canonical,
        location: {
          "@type": "Place",
          name: wedding.wedding.venue,
          address: {
            "@type": "PostalAddress",
            streetAddress: weddingEvent.addressLines.slice(0, -2).join(", "),
            addressLocality: wedding.wedding.city,
            addressRegion: "Tamil Nadu",
            postalCode: "600115",
            addressCountry: "IN",
          },
        },
        organizer: {
          "@type": "Person",
          name: wedding.families.jointLine,
          url: canonical,
        },
      };

      const replacements: Record<string, string> = {
        __PAGE_TITLE__: escapeHtml(wedding.seo.title),
        __PAGE_DESCRIPTION__: escapeHtml(wedding.seo.description),
        __CANONICAL_URL__: canonical,
        __OG_IMAGE__: ogImage,
        __OG_IMAGE_ALT__: escapeHtml(
          `An invitation to the wedding of ${couple} — ${wedding.wedding.dateLabel}`,
        ),
        __OG_LOCALE__: wedding.seo.locale.replace("_", "_"),
        __THEME_COLOR__: wedding.seo.themeColor,
        __BASE__: base,
        __SITE_NAME__: escapeHtml(`${couple} — Wedding Invitation`),
        __COUPLE_NAMES__: escapeHtml(couple),
        __WEDDING_DATE__: escapeHtml(wedding.wedding.dateLabel),
        __WEDDING_CITY__: escapeHtml(`${wedding.wedding.city}, ${wedding.wedding.country}`),
        __VENUE__: escapeHtml(wedding.wedding.venue),
        __JSON_LD__: JSON.stringify(jsonLd, null, 2).replaceAll("</", "<\\/"),
      };

      return Object.entries(replacements).reduce(
        (result, [token, value]) => result.replaceAll(token, value),
        html,
      );
    },
  };
}

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), weddingMeta()],
  build: {
    target: "es2020",
    cssCodeSplit: true,
    assetsInlineLimit: 4096,
    sourcemap: false,
  },
  server: {
    port: 5173,
    host: true,
  },
  preview: {
    port: 4173,
    host: true,
  },
});
