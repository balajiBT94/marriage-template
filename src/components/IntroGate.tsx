import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { wedding } from "../config/wedding";
import { CoupleNames } from "./CoupleNames";
import { Monogram } from "./Monogram";
import { BotanicalCorner, Flourish } from "./Ornaments";

const STORAGE_KEY = "abinaya-wedding:intro-seen";

function shouldShowIntro(): boolean {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get("intro") === "0") return false;
  // Deep links should never be interrupted by the cover.
  if (window.location.hash && window.location.hash !== "#top") return false;
  try {
    if (window.sessionStorage.getItem(STORAGE_KEY) === "1") return false;
  } catch {
    /* sessionStorage can be unavailable — show the cover anyway. */
  }
  return true;
}

export function IntroGate() {
  const [visible, setVisible] = useState(shouldShowIntro);
  const [opening, setOpening] = useState(false);
  const reduce = useReducedMotion();
  const openButton = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);
  const openedRef = useRef(false);

  const dismiss = useCallback(
    (immediate = false) => {
      if (!visible || openedRef.current) return;
      openedRef.current = true;
      setOpening(true);
      const duration = immediate ? 120 : reduce ? 180 : 900;
      timer.current = window.setTimeout(() => {
        setVisible(false);
        setOpening(false);
        try {
          window.sessionStorage.setItem(STORAGE_KEY, "1");
        } catch {
          /* no-op */
        }
        document.getElementById("top")?.focus({ preventScroll: true });
      }, duration);
    },
    [reduce, visible],
  );

  useEffect(() => {
    if (!visible) return;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousOverscroll = body.style.overscrollBehaviorY;
    body.style.overflow = "hidden";
    body.style.overscrollBehaviorY = "contain";
    const focusTimer = window.setTimeout(() => openButton.current?.focus(), 300);

    let touchStartY: number | null = null;
    const onWheel = (event: WheelEvent) => {
      if (event.deltaY > 6 || event.deltaY < -6) dismiss();
    };
    const onTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY;
      if (touchStartY == null || y == null) return;
      if (Math.abs(touchStartY - y) > 10) dismiss();
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      body.style.overflow = previousOverflow;
      body.style.overscrollBehaviorY = previousOverscroll;
      window.clearTimeout(focusTimer);
      if (timer.current) window.clearTimeout(timer.current);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [dismiss, visible]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss(true);
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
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
    return () => window.removeEventListener("keydown", onKey);
  }, [dismiss, visible]);

  const couple = `${wedding.couple.bride.firstName} & ${wedding.couple.groom.firstName}`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={dialogRef}
          className="fixed inset-0 z-[80] overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={`Open the wedding invitation of ${couple}`}
          initial={false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          {/* Cream curtains that part when the invitation opens. */}
          <motion.div
            className="absolute inset-y-0 left-0 w-1/2 border-r border-gold/30 bg-cream"
            style={{ backgroundImage: "var(--paper-grain)" }}
            animate={opening ? { x: "-101%" } : { x: 0 }}
            transition={{ duration: reduce ? 0.2 : 1.15, ease: [0.76, 0, 0.24, 1], delay: 0.08 }}
          />
          <motion.div
            className="absolute inset-y-0 right-0 w-1/2 border-l border-gold/30 bg-cream"
            style={{ backgroundImage: "var(--paper-grain)" }}
            animate={opening ? { x: "101%" } : { x: 0 }}
            transition={{ duration: reduce ? 0.2 : 1.15, ease: [0.76, 0, 0.24, 1], delay: 0.08 }}
          />

          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(255,255,255,.55),transparent_65%)]" />

          <button
            type="button"
            onClick={() => dismiss(true)}
            className="absolute right-5 top-5 z-20 rounded-full px-3 py-2 text-[0.62rem] uppercase tracking-[0.24em] text-muted transition-colors hover:text-ink focus-visible:text-ink sm:right-8 sm:top-8"
          >
            Skip intro
          </button>

          <motion.div
            className="relative z-10 flex h-full flex-col items-center justify-center px-6 py-16"
            animate={opening ? { opacity: 0, scale: 0.985, y: -60 } : { opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: reduce ? 0.15 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="pointer-events-none absolute inset-x-4 inset-y-4 border border-gold/20 sm:inset-x-8 sm:inset-y-8" />
            <BotanicalCorner className="pointer-events-none absolute -left-4 top-0 h-56 w-40 text-gold/35 sm:left-6 sm:h-72 sm:w-52" />
            <BotanicalCorner
              flip
              className="pointer-events-none absolute -right-4 bottom-0 h-56 w-40 text-gold/35 sm:right-6 sm:h-72 sm:w-52"
            />

            <motion.p
              className="eyebrow"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: opening ? 0 : 1, y: opening ? -4 : 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
            >
            The reception celebration of
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: opening ? 0 : 1, y: opening ? -6 : 0 }}
              transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <CoupleNames
                as="h1"
                className="mt-5 justify-center gap-x-[0.12em] font-serif text-[clamp(3.4rem,15vw,6.2rem)] leading-none tracking-[-0.035em] text-ink"
                ampersandClassName="text-[0.52em] text-gold"
              />
            </motion.div>

            <motion.div
              className="mt-7 flex flex-col items-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: opening ? 0 : 1 }}
              transition={{ duration: 0.8, delay: 0.45 }}
            >
              <Flourish className="h-6 w-36 text-gold/70" />
              <p className="mt-3 text-[0.68rem] uppercase tracking-[0.28em] text-muted">
                {wedding.wedding.longDate}
              </p>
              <p className="mt-1 text-[0.62rem] uppercase tracking-[0.28em] text-muted/75">
                {wedding.wedding.city}, {wedding.wedding.country}
              </p>
            </motion.div>

            <motion.div
              className="mt-10 flex flex-col items-center sm:mt-12"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: opening ? 0 : 1, y: opening ? -4 : 0 }}
              transition={{ duration: 0.9, delay: 0.6 }}
            >
              <button
                ref={openButton}
                type="button"
                onClick={() => dismiss()}
                disabled={opening}
                aria-label={`Open the invitation of ${couple}`}
                className="group relative inline-flex h-24 w-24 items-center justify-center rounded-full transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:scale-[1.04] focus-visible:scale-[1.04] disabled:cursor-default sm:h-28 sm:w-28"
              >
                <span className="absolute inset-0 rounded-full border border-gold/45 transition-all duration-700 group-hover:inset-[-6px] group-hover:border-gold/70" />
                <span className="absolute inset-[6px] rounded-full border border-gold/25" />
                <span className="absolute inset-[12px] rounded-full bg-gradient-to-br from-[#efe3cf] via-[#e5d2b1] to-[#d8bd90] shadow-[0_14px_30px_-16px_rgba(51,44,38,.7)]" />
                <span className="absolute inset-[12px] rounded-full bg-[radial-gradient(circle_at_32%_25%,rgba(255,255,255,.6),transparent_45%)]" />
                <span className="relative flex flex-col items-center text-ink">
                  <span className="font-serif text-[1.15rem] leading-none tracking-[0.04em] sm:text-[1.3rem]">
                    {wedding.theme.monogram}
                  </span>
                  <span className="mt-1 text-[0.42rem] uppercase tracking-[0.22em] text-ink/65">
                    Open
                  </span>
                </span>
              </button>
              <p className="mt-4 text-[0.6rem] uppercase tracking-[0.28em] text-muted/85">
                Tap or scroll to open
              </p>
            </motion.div>

            <div className="absolute bottom-7 flex items-center gap-3 text-gold/50">
              <span className="h-px w-10 bg-current" />
              <Monogram size="sm" className="border-gold/40" />
              <span className="h-px w-10 bg-current" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
