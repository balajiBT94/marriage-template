import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { wedding } from "../config/wedding";
import { Monogram } from "./Monogram";
import { BotanicalCorner, Flourish } from "./Ornaments";

const links = [
  { href: "#invitation", label: "Invitation" },
  { href: "#celebrations", label: "Reception" },
  { href: "#gallery", label: "Gallery" },
  { href: "#share", label: "Share" },
  { href: "#contact", label: "Contact" },
];

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => closeButton.current?.focus(), 120);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
      if (event.key === "Tab" && menuRef.current) {
        const focusable = menuRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "border-b border-gold/15 bg-cream/88 backdrop-blur-md supports-[backdrop-filter]:bg-cream/75"
            : "bg-transparent"
        }`}
      >
        <div className="container-editorial flex h-16 items-center justify-between gap-4 sm:h-20">
          <a
            href="#top"
            className="group flex items-center gap-3 rounded-full py-1"
            aria-label={`${wedding.couple.bride.firstName} & ${wedding.couple.groom.firstName} — back to the top`}
          >
            <Monogram size="sm" className="transition-transform duration-500 group-hover:rotate-[8deg]" />
            <span className="hidden font-serif text-[1.02rem] leading-none tracking-[0.01em] text-ink sm:inline">
              {wedding.couple.bride.firstName}
              <span className="mx-1 text-gold italic">&amp;</span>
              {wedding.couple.groom.firstName}
            </span>
          </a>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="ornament-link text-[0.62rem] uppercase tracking-[0.24em] text-ink/80 transition-colors hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            <a href="#celebrations" className="btn btn-primary hidden !min-h-[2.55rem] !px-5 !text-[0.62rem] sm:inline-flex">
              Venue
            </a>
            <a href="#celebrations" className="btn btn-primary !min-h-[2.5rem] !px-4 !text-[0.58rem] sm:hidden">
              Venue
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-ink transition-colors hover:bg-gold/5 md:hidden"
              aria-label="Open menu"
            >
              <span className="flex w-4 flex-col gap-[5px]">
                <span className="h-px w-full bg-current" />
                <span className="h-px w-full bg-current" />
                <span className="h-px w-3/4 bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            className="fixed inset-0 z-[70] flex flex-col bg-cream md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.1 : 0.35 }}
            style={{ backgroundImage: "var(--paper-grain)" }}
          >
            <div className="container-editorial flex h-16 items-center justify-between">
              <Monogram size="sm" />
              <button
                ref={closeButton}
                type="button"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/30"
                aria-label="Close menu"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
                  <path d="m5 5 14 14M19 5 5 19" />
                </svg>
              </button>
            </div>

            <BotanicalCorner className="pointer-events-none absolute -left-10 bottom-0 h-72 w-52 text-gold/25" />
            <BotanicalCorner flip className="pointer-events-none absolute -right-10 top-16 h-56 w-40 text-gold/20" />

            <nav
              aria-label="Mobile navigation"
              className="relative z-10 flex flex-1 flex-col items-center justify-center gap-1 px-6 pb-16"
            >
              <p className="eyebrow mb-5">The wedding of</p>
              <p className="mb-6 font-serif text-4xl text-ink">
                {wedding.couple.bride.firstName}
                <span className="mx-2 text-gold italic text-2xl">&amp;</span>
                {wedding.couple.groom.firstName}
              </p>
              <Flourish className="mb-4 h-6 w-32 text-gold/60" />
              {links.map((link, index) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="py-2.5 font-serif text-[2rem] leading-tight text-ink transition-colors hover:text-sage"
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + index * 0.05, duration: 0.45 }}
                >
                  {link.label}
                </motion.a>
              ))}
              <a
                href="#celebrations"
                onClick={() => setMenuOpen(false)}
                className="btn btn-primary mt-7"
              >
                View venue details
              </a>
              <p className="mt-8 text-[0.62rem] uppercase tracking-[0.26em] text-muted">
                {wedding.wedding.longDate} · {wedding.wedding.city}
              </p>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
