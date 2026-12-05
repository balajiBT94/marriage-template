import { wedding } from "../config/wedding";
import { mapsDirectionsUrl } from "../lib/date";
import { BotanicalCorner, Flourish } from "./Ornaments";
import { Reveal, RevealGroup, RevealItem } from "./Reveal";
import { ArrowUpRight, MapPin, PhoneIcon } from "./icons";

export function Contacts() {
  const weddingEvent = wedding.events.find((event) => event.id === "wedding") ?? wedding.events[0];

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative overflow-hidden bg-cream section-pad"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <BotanicalCorner className="absolute -left-12 top-8 h-64 w-44 text-gold/20" />
        <BotanicalCorner flip className="absolute -right-12 bottom-6 h-64 w-44 text-sage/20" />
      </div>

      <div className="container-editorial relative z-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Here to help</p>
          <h2
            id="contact-title"
            className="mt-4 font-serif text-[clamp(2.4rem,6vw,4rem)] leading-[1] tracking-[-0.03em] text-ink"
          >
            With love, our families
          </h2>
          <Flourish className="mx-auto mt-5 h-7 w-40 text-gold/70" />
          <p className="mt-5 text-[0.94rem] leading-[1.85] text-muted">
            For directions, travel, or anything at all — please call. We would be glad to help you
            find your way to us.
          </p>
        </Reveal>

        <RevealGroup className="mt-12 grid gap-4 sm:grid-cols-3" stagger={0.08}>
          {wedding.contacts.map((contact) => (
            <RevealItem key={contact.phone}>
              <div className="group flex h-full flex-col border border-gold/20 bg-paper/45 p-6 transition-colors duration-500 hover:border-gold/40 hover:bg-paper/70">
                <p className="text-[0.55rem] uppercase tracking-[0.24em] text-goldink">
                  {contact.label}
                </p>
                <h3 className="mt-3 font-serif text-[1.5rem] leading-tight text-ink">
                  {contact.name}
                </h3>
                {contact.note && <p className="mt-1 text-[0.72rem] text-muted">{contact.note}</p>}
                <a
                  href={`tel:${contact.phone}`}
                  className="mt-5 inline-flex items-center gap-2 text-[0.82rem] tracking-wide text-ink transition-colors hover:text-sage"
                  aria-label={`Call ${contact.name} at ${contact.phoneDisplay}`}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/30 text-goldink transition-colors group-hover:border-gold/60">
                    <PhoneIcon width={14} height={14} />
                  </span>
                  {contact.phoneDisplay}
                </a>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>

        {weddingEvent && (
          <Reveal className="mt-12">
            <div className="flex flex-col items-center justify-between gap-5 border-y border-gold/20 py-7 text-center sm:flex-row sm:text-left">
              <div>
                <p className="text-[0.55rem] uppercase tracking-[0.24em] text-goldink">
                  The celebrations
                </p>
                <p className="mt-1.5 font-serif text-[1.25rem] text-ink">{wedding.wedding.venue}</p>
                <p className="mt-1 text-[0.78rem] text-muted">
                  {weddingEvent.addressLines.join(", ")}
                </p>
              </div>
              <a
                href={mapsDirectionsUrl(weddingEvent)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline shrink-0 !min-h-[2.6rem] !text-[0.6rem]"
              >
                <MapPin width={14} height={14} />
                Directions
                <ArrowUpRight width={13} height={13} />
              </a>
            </div>
          </Reveal>
        )}

        <Reveal className="mt-10 text-center">
          <p className="text-[0.7rem] italic text-muted/70">
            Your presence is the only gift we ask for. Come as you are, and bring your blessings.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
