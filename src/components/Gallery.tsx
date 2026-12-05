import { AnimatePresence } from "framer-motion";
import { useState } from "react";
import { wedding } from "../config/wedding";
import { asset, assetSrcSet } from "../lib/site";
import { Lightbox } from "./Lightbox";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { ArrowUpRight } from "./icons";

export function Gallery() {
  const [active, setActive] = useState<number | null>(null);
  const photos = wedding.gallery.photos;

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-title"
      className="relative overflow-hidden bg-[linear-gradient(180deg,var(--palette-cream),#f4ede2_50%,var(--palette-cream))] section-pad"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-20 top-24 h-72 w-52 text-gold/20">
          <svg viewBox="0 0 220 300" fill="none" stroke="currentColor" strokeWidth="1.1" className="h-full w-full">
            <path d="M8 292C24 232 18 178 54 142c27-27 63-40 108-41" />
            <path d="M54 142c-5-26-19-46-42-60M54 142c24-22 40-47 46-78" />
            <ellipse cx="86" cy="99" rx="17" ry="8" transform="rotate(-35 86 99)" fill="currentColor" fillOpacity=".08" />
            <ellipse cx="33" cy="163" rx="17" ry="8" transform="rotate(24 33 163)" fill="currentColor" fillOpacity=".08" />
            <ellipse cx="109" cy="148" rx="17" ry="8" transform="rotate(-8 109 148)" fill="currentColor" fillOpacity=".08" />
          </svg>
        </div>
      </div>

      <div className="container-editorial relative z-10">
        <SectionHeading
          eyebrow={wedding.gallery.eyebrow}
          title={<span id="gallery-title">{wedding.gallery.title}</span>}
          intro={wedding.gallery.intro}
        />

        <div className="mt-12 columns-2 gap-3 sm:mt-16 sm:gap-5 lg:columns-3">
          {photos.map((photo, index) => (
            <Reveal
              key={photo.src}
              delay={Math.min(index, 4) * 0.05}
              y={18}
              className="mb-3 break-inside-avoid sm:mb-5"
            >
              <figure className="group">
                <button
                  type="button"
                  onClick={() => setActive(index)}
                  className="relative block w-full overflow-hidden bg-champagne text-left focus-visible:outline-offset-4"
                  aria-label={`View photograph${photo.caption ? `: ${photo.caption}` : ` ${index + 1}`}`}
                  style={{ backgroundColor: photo.background }}
                >
                  <img
                    src={asset(photo.src)}
                    srcSet={assetSrcSet(photo.srcSet)}
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 46vw"
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                    className="w-full object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.035]"
                    style={{ aspectRatio: `${photo.width} / ${photo.height}`, objectPosition: photo.objectPosition }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-focus-visible:opacity-100"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-4 right-4 inline-flex h-9 w-9 translate-y-2 items-center justify-center rounded-full border border-paper/40 bg-ink/25 text-paper opacity-0 backdrop-blur-sm transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                  >
                    <ArrowUpRight width={15} height={15} />
                  </span>
                </button>
                {photo.caption && (
                  <figcaption className="mt-2.5 flex items-baseline justify-between gap-2 px-0.5">
                    <span className="font-serif text-[0.9rem] italic leading-snug text-ink/75 sm:text-[1rem]">
                      {photo.caption}
                    </span>
                    <span className="hidden text-[0.5rem] uppercase tracking-[0.2em] text-muted/60 sm:inline">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </figcaption>
                )}
              </figure>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8 text-center">
          <p className="text-[0.68rem] italic text-muted/80">
            Photographs from our story — with more to come after the celebrations.
          </p>
        </Reveal>
      </div>

      <AnimatePresence>
        {active !== null && (
          <Lightbox
            photos={photos}
            index={active}
            onClose={() => setActive(null)}
            onNavigate={setActive}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
