import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { GalleryPhoto } from "../config/types";
import { asset } from "../lib/site";
import { ChevronLeft, ChevronRight, CloseIcon } from "./icons";

export function Lightbox({
  photos,
  index,
  onClose,
  onNavigate,
}: {
  photos: GalleryPhoto[];
  index: number;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}) {
  const reduce = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const photo = photos[index];

  const goPrev = useCallback(() => {
    onNavigate((index - 1 + photos.length) % photos.length);
  }, [index, onNavigate, photos.length]);

  const goNext = useCallback(() => {
    onNavigate((index + 1) % photos.length);
  }, [index, onNavigate, photos.length]);

  useEffect(() => {
    const previousActive = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => closeRef.current?.focus(), 80);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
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
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      previousActive?.focus?.({ preventScroll: true });
    };
  }, [goNext, goPrev, onClose]);

  if (!photo) return null;

  return createPortal(
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Photograph viewer"
      className="fixed inset-0 z-[90] flex flex-col bg-[#241f1b]/97 text-paper backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0.1 : 0.35 }}
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-6">
        <p className="text-[0.62rem] uppercase tracking-[0.26em] text-paper/60" aria-live="polite">
          {String(index + 1).padStart(2, "0")} <span className="mx-2 text-gold-soft/60">/</span>{" "}
          {String(photos.length).padStart(2, "0")}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-paper/20 text-paper transition-colors hover:bg-paper/10"
          aria-label="Close photograph viewer"
        >
          <CloseIcon width={18} height={18} />
        </button>
      </div>

      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden px-4 pb-2 sm:px-24"
        onClick={onClose}
      >
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            goPrev();
          }}
          className="absolute left-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-paper/20 bg-ink/20 text-paper backdrop-blur-sm transition-colors hover:bg-paper/10 sm:left-6 sm:h-14 sm:w-14"
          aria-label="Previous photograph"
        >
          <ChevronLeft width={20} height={20} />
        </button>

        <AnimatePresence mode="wait" initial={false}>
          <motion.figure
            key={photo.src}
            className="relative flex max-h-full max-w-5xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
            initial={reduce ? false : { opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, scale: 1.01 }}
            transition={{ duration: reduce ? 0.1 : 0.4, ease: [0.22, 1, 0.36, 1] }}
            drag={reduce ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.12}
            onDragEnd={(_, info) => {
              if (info.offset.x < -70 || info.velocity.x < -400) goNext();
              else if (info.offset.x > 70 || info.velocity.x > 400) goPrev();
            }}
          >
            <img
              src={asset(photo.src)}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              className="max-h-[66svh] w-auto max-w-full select-none object-contain shadow-[0_30px_90px_-30px_rgba(0,0,0,.7)] sm:max-h-[70svh]"
              draggable={false}
            />
            <figcaption className="mt-5 max-w-xl px-2 text-center">
              {photo.caption && (
                <p className="font-serif text-[1.15rem] italic text-paper/90 sm:text-[1.3rem]">
                  {photo.caption}
                </p>
              )}
              <p className="mt-2 text-[0.56rem] uppercase tracking-[0.22em] text-paper/35">
                {index + 1} of {photos.length}
              </p>
            </figcaption>
          </motion.figure>
        </AnimatePresence>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            goNext();
          }}
          className="absolute right-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-paper/20 bg-ink/20 text-paper backdrop-blur-sm transition-colors hover:bg-paper/10 sm:right-6 sm:h-14 sm:w-14"
          aria-label="Next photograph"
        >
          <ChevronRight width={20} height={20} />
        </button>
      </div>

      <div className="flex justify-center gap-2 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {photos.map((item, thumbIndex) => (
          <button
            key={item.src}
            type="button"
            onClick={() => onNavigate(thumbIndex)}
            aria-label={`View photograph ${thumbIndex + 1}`}
            aria-current={thumbIndex === index}
            className={`h-1 rounded-full transition-all duration-500 ${
              thumbIndex === index ? "w-8 bg-gold-soft" : "w-3 bg-paper/25 hover:bg-paper/50"
            }`}
          />
        ))}
      </div>
    </motion.div>,
    document.body,
  );
}
