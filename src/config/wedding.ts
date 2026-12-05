import type { WeddingConfig } from "./types";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  THE ONLY FILE YOU NEED TO EDIT
 * ─────────────────────────────────────────────────────────────────────────────
 *  All names, dates, venues, photographs, contacts and wording live here.
 *  The sample content below is a complete, working placeholder — replace it
 *  with the real wedding details before sharing the link.
 *
 *  Photographs : drop optimised .webp files into public/images/gallery and
 *                update the `gallery.photos` paths below.
 *  RSVP        : put your Google Apps Script /exec URL in .env as
 *                VITE_RSVP_ENDPOINT (see README + apps-script/Code.gs).
 *
 *  Dates use ISO 8601 with the India offset (+05:30) so the countdown is
 *  correct for guests in every time zone.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const wedding: WeddingConfig = {
  couple: {
    order: "bride-first",
    welcome:
      "With warm hearts and great joy, we invite you to celebrate this special evening with us.",
    bride: {
      firstName: "Abinaya",
      fullName: "Selvi.Abinaya",
      role: "bride",
      parents: "Daughter of Thiru. V. Thirunavukkarasu & Tmt. Gomathi",
      note: "",
    },
    groom: {
      firstName: "Mukesh",
      fullName: "Thiru.Mukesh",
      role: "groom",
      parents: "Son of Thiru. ChandraSekar & Tmt. Amutha",
      note: "",
    },
  },

  families: {
    brideFamily: "Bride's family",
    groomFamily: "Groom's family",
    jointLine: "Together with our families",
  },

  wedding: {
    dateISO: "2027-03-12T19:00:00+05:30",
    dateLabel: "Friday, 12 March 2027",
    weekday: "Friday",
    longDate: "12 March 2027",
    timeLabel: "7:00 PM onwards",
    timezone: "Asia/Kolkata",
    city: "Bengaluru",
    country: "India",
    venue: "Sri Subramanya Swamy Kalyana Mantapa",
    afterMessage:
      "Thank you for celebrating with us. Your love and blessings mean the world to us.",
  },

  invitation: {
    tamilBlessing: "வாழ்க வளமுடன்",
    blessing: "With the blessings of our elders and the grace of the Almighty",
    eyebrow: "The pleasure of your company is requested",
    headline: "at the reception of",
    body: [
      "With the blessings of our families, we joyfully invite you to join us for an evening of celebration.",
      "Your presence and good wishes will make the occasion truly special.",
    ],
    closing: "With love and gratitude,",
    rsvpBy: "We look forward to celebrating with you",
  },

  events: [
    {
      id: "reception",
      name: "Reception",
      subtitle: "An evening of celebration",
      description:
        "Join us as we celebrate together with family and friends. We would be delighted to have you with us.",
      startISO: "2027-03-12T19:00:00+05:30",
      endISO: "2027-03-12T22:00:00+05:30",
      timeLabel: "7:00 PM onwards",
      venueName: "Sri Subramanya Swamy Kalyana Mantapa",
      addressLines: [
        "Halasuru, Lingayana Palya, Jogupalya",
        "Bengaluru, Karnataka 560008",
      ],
      mapQuery: "Sri Subramanya Swamy Kalyana Mantapa, Halasuru, Lingayana Palya, Jogupalya, Bengaluru, Karnataka 560008",
      mapUrl: "https://maps.app.goo.gl/yWbwiyVEKntPJJ8z8",
      image: "/images/gallery/gallery-06-forever.webp",
      imageAlt: "Illustrated arches and florals at golden hour",
      dressCode: "Traditional / festive",
      note: "Dinner will be served.",
    },
  ],

  gallery: {
    eyebrow: "A few favourite moments",
    title: "Our story, in pictures",
    intro:
      "A few frames from our journey together.",
    photos: [
      {
        src: "/images/gallery/gallery-01-jasmine.webp",
        alt: "Illustrated jasmine garlands in blush and gold",
        caption: "Jasmine, gold and a thousand prayers",
        orientation: "portrait",
        width: 1200,
        height: 1500,
        background: "#efe1d9",
        placeholder: true,
      },
      {
        src: "/images/gallery/gallery-02-mandap.webp",
        alt: "Illustrated wedding mandap with pastel flowers and brass lamps",
        caption: "A beautiful beginning",
        orientation: "landscape",
        width: 1500,
        height: 1100,
        background: "#e7e5da",
        placeholder: true,
      },
      {
        src: "/images/gallery/gallery-03-blessing.webp",
        alt: "Illustrated brass lamp and lotus flowers for a blessing",
        caption: "Blessed by those we love",
        orientation: "landscape",
        width: 1500,
        height: 1100,
        background: "#f1e8d8",
        placeholder: true,
      },
      {
        src: "/images/gallery/gallery-04-courtyard.webp",
        alt: "Illustrated heritage courtyard with arches and potted palms",
        caption: "Moments to cherish",
        orientation: "portrait",
        width: 1200,
        height: 1500,
        background: "#e6e3d6",
        placeholder: true,
      },
      {
        src: "/images/gallery/gallery-05-stars.webp",
        alt: "Illustrated celestial mandala with fine gold constellations",
        caption: "Written in the stars",
        orientation: "square",
        width: 1200,
        height: 1200,
        background: "#eee4da",
        placeholder: true,
      },
      {
        src: "/images/gallery/gallery-06-forever.webp",
        alt: "Illustrated golden-hour arches and botanicals",
        caption: "To our forever",
        orientation: "landscape",
        width: 1500,
        height: 1100,
        background: "#efe4d6",
        placeholder: true,
      },
    ],
  },

  rsvp: {
    endpoint: "",
    eyebrow: "Will you join us?",
    title: "Kindly respond",
    intro:
      "Your presence would mean the world to us. Please let us know if you can celebrate with us, and how many are in your party.",
    deadlineLabel: "5 March 2027",
    deadlineISO: "2027-03-05T23:59:59+05:30",
    maxAttendees: 10,
    askForPhone: true,
    messagePlaceholder:
      "A note for the couple, a blessing, or anything we should know…",
  },

  contacts: [
    {
      label: "Bride's family",
      name: "Bride's family",
      phone: "+919790754897",
      phoneDisplay: "+91 97907 54897",
      note: "For any assistance",
    },
    {
      label: "Groom's family",
      name: "Groom's family",
      phone: "+919742887790",
      phoneDisplay: "+91 97428 87790",
      note: "For any assistance",
    },
  ],

  share: {
    message:
      "We warmly invite you to celebrate the reception of Selvi.Abinaya & Thiru.Mukesh on 12 March 2027 (Friday, 7:00 PM onwards) at Sri Subramanya Swamy Kalyana Mantapa, Halasuru, Bengaluru. Invitation: {url}",
  },

  seo: {
    title: "Abinaya & Mukesh — Reception Invitation · 12 March 2027",
    description:
      "Selvi.Abinaya & Thiru.Mukesh invite you to their reception on 12 March 2027 at Sri Subramanya Swamy Kalyana Mantapa, Halasuru, Bengaluru.",
    siteUrl: "",
    ogImage: "/images/og-image.jpg",
    themeColor: "#f8f3ea",
    locale: "en_IN",
  },
  theme: {
    palette: {
      cream: "#f8f3ea",
      paper: "#fdfbf6",
      ink: "#332c26",
      muted: "#6b6055",
      sage: "#5f7058",
      sageLight: "#dfe5d9",
      blush: "#d8c2b4",
      blushLight: "#efe5dc",
      gold: "#b08b52",
      goldSoft: "#dcc9a4",
      champagne: "#ece3d2",
    },
    music: {
      enabled: false,
      src: "",
      title: "Instrumental",
      volume: 0.35,
    },
    monogram: "A & M",
    hashtag: "#AbinayaWedsMukesh",
  },
};
