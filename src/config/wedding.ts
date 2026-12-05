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
      "Two hearts, two families, and a lifetime of togetherness. We would love for you to be part of our beginning.",
    bride: {
      firstName: "Abinaya",
      fullName: "Abinaya",
      role: "bride",
      parents: "Daughter of Mr. S. Raghavan & Mrs. Lakshmi Raghavan",
      note: "Chennai",
    },
    groom: {
      firstName: "Mukesh",
      fullName: "Mukesh",
      role: "groom",
      parents: "Son of Mr. R. Viswanathan & Mrs. Meenakshi Viswanathan",
      note: "Chennai",
    },
  },

  families: {
    brideFamily: "The Raghavan Family",
    groomFamily: "The Viswanathan Family",
    jointLine: "Together with the Raghavan and Viswanathan families",
  },

  wedding: {
    dateISO: "2027-02-12T09:30:00+05:30",
    dateLabel: "Friday, 12 February 2027",
    weekday: "Friday",
    longDate: "12 February 2027",
    timeLabel: "9:30 AM",
    timezone: "Asia/Kolkata",
    city: "Chennai",
    country: "India",
    venue: "The Amrita Mandapam, Aranya Garden Estate",
    afterMessage:
      "We are married! Thank you for the love, prayers and blessings that brought us here. Our forever begins today.",
  },

  invitation: {
    tamilBlessing: "வாழ்க வளமுடன்",
    blessing: "With the blessings of our elders and the grace of the Almighty",
    eyebrow: "The pleasure of your company is requested",
    headline: "at the celebration of our wedding",
    body: [
      "Two families, one celebration. We would be honoured to have you beside us as we exchange garlands, speak our vows, and begin a lifetime together.",
      "Please join us for the muhurtham and the celebrations that follow — for your presence, prayers and blessings are the greatest gift we could receive.",
    ],
    closing: "With love and gratitude,",
    rsvpBy: "Kindly respond by 20 January 2027",
  },

  events: [
    {
      id: "engagement",
      name: "Engagement",
      subtitle: "A beginning, surrounded by family",
      description:
        "An evening of music, laughter and blessings as our families come together to celebrate our engagement.",
      startISO: "2027-02-11T18:30:00+05:30",
      endISO: "2027-02-11T22:00:00+05:30",
      timeLabel: "6:30 PM onwards",
      venueName: "The Garden Pavilion",
      addressLines: [
        "Aranya Garden Estate",
        "1 Shoreline Road, Injambakkam",
        "Chennai 600115",
      ],
      mapQuery: "Aranya Garden Estate, Injambakkam, Chennai",
      image: "/images/gallery/gallery-01-jasmine.webp",
      imageAlt: "Illustrated jasmine garlands in blush and gold",
      dressCode: "Indian festive — pastels and florals",
      note: "Dinner will be served.",
    },
    {
      id: "wedding",
      name: "Wedding & Muhurtham",
      subtitle: "The day we say yes to forever",
      description:
        "The sacred ceremony, followed by lunch with both families. The muhurtham is at 9:30 AM; please arrive a little early to be seated.",
      startISO: "2027-02-12T07:00:00+05:30",
      endISO: "2027-02-12T13:00:00+05:30",
      timeLabel: "Muhurtham at 9:30 AM",
      venueName: "The Amrita Mandapam",
      addressLines: [
        "Aranya Garden Estate",
        "1 Shoreline Road, Injambakkam",
        "Chennai 600115",
      ],
      mapQuery: "Aranya Garden Estate, Injambakkam, Chennai",
      image: "/images/gallery/gallery-02-mandap.webp",
      imageAlt: "Illustrated mandap with florals and brass lamps",
      dressCode: "Traditional Indian",
      note: "Breakfast and a traditional sadhya lunch will be served.",
    },
    {
      id: "reception",
      name: "Reception",
      subtitle: "An evening of celebration",
      description:
        "Join us for cocktails, dinner and dancing as we celebrate the newlyweds under the stars.",
      startISO: "2027-02-13T19:00:00+05:30",
      endISO: "2027-02-13T23:00:00+05:30",
      timeLabel: "7:00 PM onwards",
      venueName: "The Cascade Ballroom",
      addressLines: [
        "The Meridian Grand",
        "12 Cathedral Road",
        "Chennai 600086",
      ],
      mapQuery: "The Meridian Grand, Cathedral Road, Chennai",
      image: "/images/gallery/gallery-06-forever.webp",
      imageAlt: "Illustrated arches and florals at golden hour",
      dressCode: "Cocktail / festive evening",
      note: "Dinner and live music.",
    },
  ],

  gallery: {
    eyebrow: "A few favourite moments",
    title: "Our story, in pictures",
    intro:
      "From the first hello to the promise of forever — a few frames from our journey together.",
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
        caption: "Under the mandap",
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
        caption: "The courtyard where we said yes",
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
    deadlineLabel: "20 January 2027",
    deadlineISO: "2027-01-20T23:59:59+05:30",
    maxAttendees: 10,
    askForPhone: true,
    messagePlaceholder:
      "A note for the couple, a blessing, or anything we should know…",
  },

  contacts: [
    {
      label: "Bride's family",
      name: "Raghavan family",
      phone: "+919840000000",
      phoneDisplay: "+91 98400 00000",
      note: "For invitations and travel",
    },
    {
      label: "Groom's family",
      name: "Viswanathan family",
      phone: "+919840000001",
      phoneDisplay: "+91 98400 00001",
      note: "For local arrangements",
    },
    {
      label: "Wedding coordinator",
      name: "Meera Krishnan",
      phone: "+919840000002",
      phoneDisplay: "+91 98400 00002",
      note: "For anything at all",
    },
  ],

  share: {
    message:
      "We warmly invite you to celebrate this special occasion with us — the wedding of Abinaya & Mukesh on 12 February 2027 in Chennai. Please find our wedding invitation here: {url}",
  },

  seo: {
    title: "Abinaya & Mukesh — A Wedding Invitation · 12 February 2027",
    description:
      "Abinaya & Mukesh are getting married on 12 February 2027 in Chennai. View our invitation, the celebrations, photographs and RSVP.",
    siteUrl: "",
    ogImage: "/images/og-image.jpg",
    themeColor: "#f8f3ea",
    locale: "en_IN",
  },

  theme: {
    monogram: "A & M",
    hashtag: "#AbinayaWedsMukesh",
    palette: {
      cream: "#f8f3ea",
      paper: "#fdfbf6",
      ink: "#332c26",
      muted: "#6b6055",
      sage: "#5f7058",
      sageLight: "#dfe5d9",
      blush: "#d9aaa0",
      blushLight: "#f2e0da",
      gold: "#b08b52",
      goldSoft: "#d8bf92",
      champagne: "#ecdec8",
    },
    music: {
      enabled: false,
      src: "",
      title: "An instrumental interlude",
      volume: 0.35,
    },
  },
};

export default wedding;
