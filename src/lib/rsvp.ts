import { wedding } from "../config/wedding";
import { getInviteUrl } from "./site";

export type Attendance = "yes" | "no";

export type RsvpPayload = {
  version: 1;
  name: string;
  phone: string;
  attending: Attendance;
  attendees: number;
  message: string;
  submittedAt: string;
  inviteUrl: string;
  website: string;
  elapsedMs: number;
};

export type RsvpResult =
  | { ok: true; reference?: string; demo?: boolean }
  | { ok: false; error: string; code?: string };

export type LastSubmission = {
  name: string;
  phone: string;
  attending: Attendance;
  attendees: number;
  at: number;
  reference?: string;
  demo?: boolean;
};

const LAST_KEY = "abinaya-wedding:last-rsvp";
const LAST_AT_KEY = "abinaya-wedding:last-rsvp-at";
const MIN_SECONDS_BETWEEN = 45;
const DUPLICATE_WINDOW_DAYS = 45;

export function getRsvpEndpoint(): string {
  const env = (import.meta.env.VITE_RSVP_ENDPOINT || "").trim();
  const fallback = (wedding.rsvp.endpoint || "").trim();
  return env || fallback;
}

export function isDemoMode(): boolean {
  return getRsvpEndpoint() === "";
}

export function normalisePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

function fingerprint(name: string, phone: string): string {
  return `${name.trim().toLowerCase().replace(/\s+/g, " ")}|${normalisePhone(phone)}`;
}

export function getLastSubmission(): LastSubmission | null {
  try {
    const raw = window.localStorage.getItem(LAST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LastSubmission;
    if (!parsed?.at) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function findDuplicate(name: string, phone: string): LastSubmission | null {
  const last = getLastSubmission();
  if (!last) return null;
  const age = Date.now() - last.at;
  if (age > DUPLICATE_WINDOW_DAYS * 86_400_000) return null;
  if (fingerprint(last.name, last.phone) === fingerprint(name, phone)) return last;
  return null;
}

function remember(payload: Omit<RsvpPayload, "website" | "elapsedMs">, reference?: string, demo?: boolean) {
  try {
    const record: LastSubmission = {
      name: payload.name,
      phone: payload.phone,
      attending: payload.attending,
      attendees: payload.attendees,
      at: Date.now(),
      reference,
      demo,
    };
    window.localStorage.setItem(LAST_KEY, JSON.stringify(record));
    window.localStorage.setItem(LAST_AT_KEY, String(Date.now()));
  } catch {
    /* localStorage can be unavailable in private modes — submission still succeeds. */
  }
}

export function clearLastSubmission(): void {
  try {
    window.localStorage.removeItem(LAST_KEY);
    window.localStorage.removeItem(LAST_AT_KEY);
  } catch {
    /* no-op */
  }
}

function secondsSinceLastAttempt(): number | null {
  try {
    const raw = window.localStorage.getItem(LAST_AT_KEY);
    if (!raw) return null;
    return (Date.now() - Number(raw)) / 1000;
  } catch {
    return null;
  }
}

export function validateRsvp(input: {
  name: string;
  phone: string;
  attending: Attendance;
  attendees: number;
  message: string;
  maxAttendees: number;
  askForPhone: boolean;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  if (name.length < 2) errors.name = "Please share the name we should greet.";
  if (name.length > 80) errors.name = "Please keep the name under 80 characters.";

  const phone = normalisePhone(input.phone);
  if (input.askForPhone && input.phone.trim() && (phone.replace("+", "").length < 7 || phone.replace("+", "").length > 15)) {
    errors.phone = "Please enter a valid mobile number, including the country code.";
  }

  if (input.attending === "yes") {
    if (!Number.isInteger(input.attendees) || input.attendees < 1) {
      errors.attendees = "Please tell us how many guests are attending.";
    }
    if (input.attendees > input.maxAttendees) {
      errors.attendees = `For larger groups, please contact the family (up to ${input.maxAttendees} per response).`;
    }
  }

  if (input.message.length > 600) {
    errors.message = "Please keep your note under 600 characters.";
  }

  return errors;
}

/** POST to the Apps Script endpoint using a "simple" text/plain request (no CORS preflight). */
async function postToAppsScript(payload: RsvpPayload): Promise<RsvpResult> {
  const endpoint = getRsvpEndpoint();
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal,
    });

    const text = await response.text();
    let body: unknown = null;
    try {
      body = JSON.parse(text);
    } catch {
      // Apps Script occasionally returns an HTML error page after a redirect.
      throw new Error("Unexpected response");
    }

    const result = body as { ok?: boolean; reference?: string; error?: string; code?: string };
    if (result?.ok) {
      return { ok: true, reference: result.reference };
    }
    return {
      ok: false,
      error: result?.error || "We could not save your RSVP. Please try again.",
      code: result?.code,
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function submitRsvp(input: {
  name: string;
  phone: string;
  attending: Attendance;
  attendees: number;
  message: string;
  website: string;
  elapsedMs: number;
}): Promise<RsvpResult> {
  // Check for a known duplicate first so the guest gets the most helpful
  // message rather than the generic "please wait" cooldown notice.
  const duplicate = findDuplicate(input.name, input.phone);
  if (duplicate) {
    return {
      ok: false,
      error:
        "It looks like a response for this guest has already been sent from this device. Please contact the family if you need to change it.",
      code: "DUPLICATE",
    };
  }

  const cooldown = secondsSinceLastAttempt();
  if (cooldown !== null && cooldown < MIN_SECONDS_BETWEEN) {
    return {
      ok: false,
      error: "Your response was just sent. Please wait a moment before trying again.",
      code: "THROTTLED",
    };
  }

  const payload: RsvpPayload = {
    version: 1,
    name: input.name.trim(),
    phone: input.phone.trim(),
    attending: input.attending,
    attendees: input.attending === "yes" ? Math.min(wedding.rsvp.maxAttendees, Math.max(1, input.attendees)) : 0,
    message: input.message.trim(),
    submittedAt: new Date().toISOString(),
    inviteUrl: getInviteUrl(),
    website: input.website,
    elapsedMs: input.elapsedMs,
  };

  if (isDemoMode()) {
    await new Promise((resolve) => window.setTimeout(resolve, 900));
    const reference = `DEMO-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    remember(payload, reference, true);
    return { ok: true, reference, demo: true };
  }

  try {
    const result = await postToAppsScript(payload);
    if (result.ok) {
      remember(payload, result.reference);
    }
    return result;
  } catch (error) {
    const aborted = error instanceof DOMException && error.name === "AbortError";
    return {
      ok: false,
      error: aborted
        ? "The connection timed out. Please check your internet and try again."
        : "We could not reach the RSVP service. Please try again in a moment, or call the family using the number below.",
      code: aborted ? "TIMEOUT" : "NETWORK",
    };
  }
}
