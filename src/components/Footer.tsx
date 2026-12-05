import { wedding } from "../config/wedding";
import { CoupleNames } from "./CoupleNames";
import { Monogram } from "./Monogram";
import { BotanicalCorner, Flourish } from "./Ornaments";
import { ArrowUpRight } from "./icons";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(140deg,#3d493a_0%,#4c5a45_52%,#35402f_100%)] text-paper">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <BotanicalCorner className="absolute -left-14 bottom-0 h-80 w-56 text-paper/[0.08]" />
        <BotanicalCorner flip className="absolute -right-14 top-0 h-80 w-56 text-gold-soft/[0.13]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-soft/50 to-transparent" />
      </div>

      <div className="container-editorial relative z-10 flex flex-col items-center py-16 text-center sm:py-20">
        <Monogram size="lg" className="!border-paper/30 !text-paper" />
        <CoupleNames
          as="p"
          className="mt-6 justify-center font-serif text-[clamp(2.6rem,8vw,4.6rem)] leading-none tracking-[-0.04em] text-paper"
          ampersandClassName="!text-gold-soft"
        />
        <Flourish className="mt-6 h-7 w-44 text-gold-soft/60" />
        <p className="mt-5 text-[0.66rem] uppercase tracking-[0.28em] text-paper/65">
          {wedding.wedding.longDate} · {wedding.wedding.city}, {wedding.wedding.country}
        </p>
        <p className="mt-2 text-[0.6rem] uppercase tracking-[0.24em] text-gold-soft/80">
          {wedding.theme.hashtag}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-[0.6rem] uppercase tracking-[0.2em] text-paper/55">
          <a href="#top" className="transition-colors hover:text-paper">
            Back to the top
          </a>
          <a href="#invitation" className="transition-colors hover:text-paper">
            The invitation
          </a>
          <a href="#rsvp" className="transition-colors hover:text-paper">
            RSVP
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-paper"
          >
            Contact
            <ArrowUpRight width={11} height={11} />
          </a>
        </div>

        <div className="mt-12 h-px w-24 bg-paper/15" />
        <p className="mt-6 max-w-md font-serif text-[1.05rem] italic leading-relaxed text-paper/70">
          “And so, with the blessings of our families and the love of our friends, we begin.”
        </p>
        <p className="mt-6 text-[0.55rem] uppercase tracking-[0.22em] text-paper/35">
          Made with love · {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}
