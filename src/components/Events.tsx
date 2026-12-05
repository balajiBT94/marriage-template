import { wedding } from "../config/wedding";
import type { WeddingEvent } from "../config/types";
import {
  eventDateParts,
  formatTimeRange,
  googleCalendarUrl,
  mapsDirectionsUrl,
} from "../lib/date";
import { asset, getInviteUrl } from "../lib/site";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { ArrowUpRight, CalendarIcon, ClockIcon, MapPin } from "./icons";

function EventRow({ event, index }: { event: WeddingEvent; index: number }) {
  const parts = eventDateParts(event.startISO);
  const image = event.image || wedding.gallery.photos[0]?.src;
  const imageAlt = event.imageAlt || "Botanical wedding artwork";

  return (
    <article className="grid gap-8 border-t border-gold/20 py-10 md:grid-cols-12 md:gap-8 md:py-14 lg:gap-10">
      <div className="flex items-start justify-between md:col-span-2 md:flex-col md:justify-start">
        <span className="text-[0.6rem] uppercase tracking-[0.24em] text-goldink">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="text-right md:mt-5 md:text-left">
          <p className="text-[0.58rem] uppercase tracking-[0.22em] text-muted">{parts.weekday}</p>
          <p className="font-serif text-[3.6rem] leading-[0.8] tracking-[-0.04em] text-ink sm:text-[4.2rem]">
            {parts.day}
          </p>
          <p className="mt-2 text-[0.62rem] uppercase tracking-[0.22em] text-muted">
            {parts.month} {parts.year}
          </p>
        </div>
      </div>

      <div className="md:col-span-6">
        {event.subtitle && <p className="eyebrow">{event.subtitle}</p>}
        <h3 className="mt-3 font-serif text-[clamp(2rem,4.5vw,2.9rem)] leading-tight tracking-[-0.02em] text-ink">
          {event.name}
        </h3>
        {event.description && (
          <p className="mt-3 max-w-lg text-[0.92rem] leading-[1.85] text-muted">{event.description}</p>
        )}

        <dl className="mt-6 space-y-4 text-[0.9rem]">
          <div className="flex gap-3">
            <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-goldink" />
            <div>
              <dt className="sr-only">Time</dt>
              <dd className="text-ink">{event.timeLabel || formatTimeRange(event.startISO, event.endISO)}</dd>
              <dd className="mt-0.5 text-[0.76rem] text-muted">
                {formatTimeRange(event.startISO, event.endISO)} IST
              </dd>
            </div>
          </div>
          <div className="flex gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-goldink" />
            <div>
              <dt className="sr-only">Venue</dt>
              <dd className="text-ink">{event.venueName}</dd>
              <dd className="mt-0.5 leading-relaxed text-muted">
                {event.addressLines.join(", ")}
              </dd>
            </div>
          </div>
        </dl>

        {(event.dressCode || event.note) && (
          <div className="mt-6 space-y-1 border-l border-gold/30 pl-4 text-[0.76rem] leading-relaxed text-muted">
            {event.dressCode && (
              <p>
                <span className="uppercase tracking-[0.18em] text-ink/60">Dress</span>{" "}
                {event.dressCode}
              </p>
            )}
            {event.note && <p>{event.note}</p>}
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href={mapsDirectionsUrl(event)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline !min-h-[2.6rem] !px-4 !text-[0.6rem]"
          >
            <MapPin width={14} height={14} />
            Get directions
          </a>
          {event.showCalendar !== false && (
            <a
              href={googleCalendarUrl(event, getInviteUrl())}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-soft !min-h-[2.6rem] !px-4 !text-[0.6rem]"
            >
              <CalendarIcon width={14} height={14} />
              Add to calendar
            </a>
          )}
        </div>
      </div>

      <div className="md:col-span-4">
        <div className="group relative">
          <div
            aria-hidden="true"
            className="absolute -inset-1.5 rounded-[2px] border border-gold/25 transition-transform duration-700 group-hover:translate-x-1 group-hover:translate-y-1"
          />
          <div className="relative overflow-hidden bg-champagne">
            <img
              src={asset(image)}
              alt={imageAlt}
              width={1200}
              height={900}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.035]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-paper">
              <span className="text-[0.55rem] uppercase tracking-[0.24em]">{parts.month} {parts.year}</span>
              <a
                href={mapsDirectionsUrl(event)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open directions to ${event.venueName} in Google Maps`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-paper/40 bg-ink/20 backdrop-blur-sm transition-colors hover:bg-ink/45"
              >
                <ArrowUpRight width={14} height={14} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Events() {
  return (
    <section
      id="celebrations"
      aria-labelledby="celebrations-title"
      className="relative overflow-hidden bg-cream section-pad"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
      <div className="container-editorial">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <SectionHeading
              eyebrow="Save the date"
              title={
                <span id="celebrations-title">
                  The celebrations
                </span>
              }
              align="left"
            />
          </div>
          <Reveal className="md:col-span-5 md:pb-2" delay={0.1}>
            <p className="max-w-sm text-[0.94rem] leading-[1.9] text-muted md:ml-auto">
              Three days of ceremony, laughter and togetherness. We would be so happy to have you
              with us for as many moments as you can share.
            </p>
            <p className="mt-4 text-[0.6rem] uppercase tracking-[0.22em] text-goldink md:ml-auto">
              All timings are India Standard Time
            </p>
          </Reveal>
        </div>

        <div className="mt-10 md:mt-14">
          {wedding.events.map((event, index) => (
            <Reveal key={event.id} delay={index * 0.04}>
              <EventRow event={event} index={index} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
