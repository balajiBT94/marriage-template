/**
 * Shape of the single wedding configuration file.
 * Everything a couple needs to change lives in `wedding.ts`.
 */

export type Palette = {
  cream: string;
  paper: string;
  ink: string;
  muted: string;
  sage: string;
  sageLight: string;
  blush: string;
  blushLight: string;
  gold: string;
  goldSoft: string;
  champagne: string;
};

export type Person = {
  /** The short name used in the hero and navigation. */
  firstName: string;
  /** Full name used in the formal invitation. */
  fullName: string;
  role: "bride" | "groom";
  /** e.g. "Daughter of Mr. S. Raghavan & Mrs. Lakshmi Raghavan" */
  parents: string;
  /** Optional one-line introduction shown beneath the name in the invitation. */
  note?: string;
};

export type WeddingEvent = {
  id: string;
  name: string;
  /** Short kicker, e.g. "The engagement". */
  subtitle?: string;
  description?: string;
  /** ISO 8601 timestamp with the Asia/Kolkata offset. */
  startISO: string;
  endISO: string;
  /** A human-friendly time line. Falls back to the formatted start–end times. */
  timeLabel?: string;
  venueName: string;
  addressLines: string[];
  /** Used to build the Google Maps directions URL. Defaults to address + venue. */
  mapQuery?: string;
  /** Optional direct map/directions URL (overrides generated directions link). */
  mapUrl?: string;
  image?: string;
  imageAlt?: string;
  dressCode?: string;
  note?: string;
  /** Hide the calendar link for events such as a family lunch. */
  showCalendar?: boolean;
};

export type GalleryPhoto = {
  src: string;
  alt: string;
  caption?: string;
  /** Controls the span in the editorial grid. */
  orientation: "portrait" | "landscape" | "square";
  width: number;
  height: number;
  /** Optional responsive candidates, e.g. "/images/photo-800.webp 800w, ..." */
  srcSet?: string;
  /** Shown while the image loads. */
  background?: string;
  /** Optional focal point for image cropping, e.g. "35% center". */
  objectPosition?: string;
  /** Mark sample artwork so the UI can optionally flag it in development. */
  placeholder?: boolean;
};

export type Contact = {
  label: string;
  name: string;
  phone: string;
  /** Display version of the number. */
  phoneDisplay: string;
  note?: string;
};

export type ThemeConfig = {
  palette: Palette;
  /** Optional background instrumental. Leave src empty until you add a track. */
  music: {
    enabled: boolean;
    src: string;
    title: string;
    volume: number;
  };
  /** Decorative monogram used in the seal, favicon and footer. */
  monogram: string;
  hashtag: string;
};

export type WeddingConfig = {
  couple: {
    bride: Person;
    groom: Person;
    /** Which name appears first throughout the site. */
    order: "bride-first" | "groom-first";
    /** A short line beneath the names on the cover. */
    welcome: string;
  };
  families: {
    brideFamily: string;
    groomFamily: string;
    /** The joined-family line used in the formal invitation. */
    jointLine: string;
  };
  wedding: {
    /** The muhurtham / ceremony moment used by the countdown. */
    dateISO: string;
    /** Long date shown on the cover. */
    dateLabel: string;
    /** e.g. "Friday" */
    weekday: string;
    /** e.g. "12 February 2027" */
    longDate: string;
    /** e.g. "9:30 AM" */
    timeLabel: string;
    timezone: string;
    city: string;
    country: string;
    venue: string;
    /** Shown after the wedding moment passes. */
    afterMessage: string;
  };
  invitation: {
    tamilBlessing?: string;
    blessing: string;
    eyebrow: string;
    headline: string;
    body: string[];
    closing: string;
    /** e.g. "Kindly respond by 20 January 2027" */
    rsvpBy: string;
  };
  events: WeddingEvent[];
  gallery: {
    eyebrow: string;
    title: string;
    intro: string;
    photos: GalleryPhoto[];
  };
  rsvp: {
    /** Optional fallback; VITE_RSVP_ENDPOINT takes precedence. */
    endpoint: string;
    eyebrow: string;
    title: string;
    intro: string;
    deadlineLabel: string;
    /** Hard stop for the form after this ISO date. Leave empty to always accept. */
    deadlineISO: string;
    maxAttendees: number;
    askForPhone: boolean;
    messagePlaceholder: string;
  };
  contacts: Contact[];
  share: {
    /** The default WhatsApp message. {url} is replaced with the public link. */
    message: string;
  };
  seo: {
    title: string;
    description: string;
    /** Optional full URL. VITE_SITE_URL takes precedence in production. */
    siteUrl: string;
    ogImage: string;
    themeColor: string;
    locale: string;
  };
  theme: ThemeConfig;
};
