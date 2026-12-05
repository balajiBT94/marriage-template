import { useEffect } from "react";
import { wedding } from "./config/wedding";
import { Contacts } from "./components/Contacts";
import { Countdown } from "./components/Countdown";
import { Events } from "./components/Events";
import { Footer } from "./components/Footer";
import { Gallery } from "./components/Gallery";
import { Hero } from "./components/Hero";
import { IntroGate } from "./components/IntroGate";
import { Invitation } from "./components/Invitation";
import { MusicToggle } from "./components/MusicToggle";
// RSVP moved to open items for now.
// import { Rsvp } from "./components/Rsvp";
import { Share } from "./components/Share";
import { SiteNav } from "./components/SiteNav";

const paletteVars: Record<string, string> = {
  cream: "cream",
  paper: "paper",
  ink: "ink",
  muted: "muted",
  sage: "sage",
  sageLight: "sage-light",
  blush: "blush",
  blushLight: "blush-light",
  gold: "gold",
  goldSoft: "gold-soft",
  champagne: "champagne",
};

export default function App() {
  useEffect(() => {
    const root = document.documentElement;
    Object.entries(wedding.theme.palette).forEach(([key, value]) => {
      const cssVar = paletteVars[key];
      if (cssVar) root.style.setProperty(`--palette-${cssVar}`, value);
    });
    const themeColor = document.querySelector('meta[name="theme-color"]');
    themeColor?.setAttribute("content", wedding.seo.themeColor);
    root.lang = "en-IN";
  }, []);

  return (
    <>
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-24 bg-ink px-5 py-3 text-[0.65rem] uppercase tracking-[0.2em] text-paper transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <IntroGate />
      <SiteNav />

      <main id="main-content">
        <Hero />
        <Invitation />
        <Countdown />
        <Events />
        <Gallery />
        {/* RSVP moved to open items for now. */}
        <Share />
        <Contacts />
      </main>

      <Footer />
      <MusicToggle />
    </>
  );
}
