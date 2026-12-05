import { wedding } from "../config/wedding";
import type { WeddingEvent } from "../config/types";

const TIME_ZONE = "Asia/Kolkata";

export type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  totalMs: number;
};

export function getCountdown(targetISO: string, now = Date.now()): Countdown {
  const target = new Date(targetISO).getTime();
  const diff = Math.max(0, target - now);
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1_000) % 60),
    isPast: now >= target,
    totalMs: diff,
  };
}

export function formatEventDate(iso: string, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: TIME_ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
    ...options,
  }).format(new Date(iso));
}

export function eventDateParts(iso: string): {
  weekday: string;
  day: string;
  month: string;
  year: string;
} {
  const date = new Date(iso);
  return {
    weekday: new Intl.DateTimeFormat("en-IN", { timeZone: TIME_ZONE, weekday: "long" }).format(date),
    day: new Intl.DateTimeFormat("en-IN", { timeZone: TIME_ZONE, day: "2-digit" }).format(date),
    month: new Intl.DateTimeFormat("en-IN", { timeZone: TIME_ZONE, month: "short" })
      .format(date)
      .replace(".", ""),
    year: new Intl.DateTimeFormat("en-IN", { timeZone: TIME_ZONE, year: "numeric" }).format(date),
  };
}

export function formatEventTime(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));
}

export function formatTimeRange(startISO: string, endISO: string): string {
  return `${formatEventTime(startISO)} – ${formatEventTime(endISO)}`;
}

/** Google Maps directions deep link. */
export function mapsDirectionsUrl(
  event: Pick<WeddingEvent, "mapQuery" | "mapUrl" | "venueName" | "addressLines">,
): string {
  if (event.mapUrl) return event.mapUrl;
  const destination = event.mapQuery || [event.venueName, ...event.addressLines].join(", ");
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

export function mapsSearchUrl(event: Pick<WeddingEvent, "mapQuery" | "venueName" | "addressLines">): string {
  const destination = event.mapQuery || [event.venueName, ...event.addressLines].join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;
}

function googleDate(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function googleCalendarUrl(event: WeddingEvent, inviteUrl: string): string {
  const title = `${wedding.couple.bride.firstName} & ${wedding.couple.groom.firstName} — ${event.name}`;
  const details = [
    event.description,
    event.dressCode ? `Dress code: ${event.dressCode}` : "",
    `Invitation: ${inviteUrl}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  const location = [event.venueName, ...event.addressLines].join(", ");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${googleDate(event.startISO)}/${googleDate(event.endISO)}`,
    details,
    location,
    ctz: TIME_ZONE,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** A single "add all celebrations" calendar entry is not reliable across events, so none is offered. */
