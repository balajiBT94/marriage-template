import { wedding } from "../config/wedding";

/** Join the Vite base path with a public asset path. */
export function asset(path: string): string {
  if (!path) return "";
  if (/^(https?:)?\/\//.test(path) || path.startsWith("data:")) return path;
  const base = import.meta.env.BASE_URL || "/";
  return `${base}${path.replace(/^\/+/, "")}`;
}

/**
 * Apply the Vite base path to every URL in a `srcSet` string, so responsive
 * gallery images keep working on GitHub Pages project sites.
 */
export function assetSrcSet(srcSet?: string): string | undefined {
  if (!srcSet) return undefined;
  return srcSet
    .split(",")
    .map((candidate) => {
      const [url, ...descriptor] = candidate.trim().split(/\s+/);
      return [asset(url), ...descriptor].join(" ");
    })
    .join(", ");
}

/** Ordered couple names for display. */
export function coupleNames(): { first: string; second: string } {
  const { bride, groom, order } = wedding.couple;
  const [one, two] = order === "groom-first" ? [groom, bride] : [bride, groom];
  return { first: one.firstName, second: two.firstName };
}

export function coupleFullNames(): string {
  const { bride, groom, order } = wedding.couple;
  const [one, two] = order === "groom-first" ? [groom, bride] : [bride, groom];
  return `${one.fullName} & ${two.fullName}`;
}

function isPlaceholderUrl(url: string): boolean {
  return !url || /example\.(com|org)/i.test(url) || /localhost/i.test(url);
}

/**
 * The public base URL of the invitation. In production this comes from
 * VITE_SITE_URL (set by the GitHub Pages workflow); locally we use the
 * current origin + base so QR codes and share links still work.
 */
export function getInviteUrl(): string {
  const configured = (import.meta.env.VITE_SITE_URL || wedding.seo.siteUrl || "").trim();
  if (!isPlaceholderUrl(configured)) {
    return `${configured.replace(/\/+$/, "")}/`;
  }
  if (typeof window !== "undefined") {
    const base = import.meta.env.BASE_URL || "/";
    return `${window.location.origin}${base}`;
  }
  return "/";
}

export function getInviteUrlDisplay(): string {
  return getInviteUrl().replace(/^https?:\/\//, "").replace(/\/$/, "");
}
