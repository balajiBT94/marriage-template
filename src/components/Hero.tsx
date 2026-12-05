import { motion, useReducedMotion } from "framer-motion";
import { wedding } from "../config/wedding";
import { asset, coupleNames } from "../lib/site";
import { Monogram } from "./Monogram";
import { ArchOutline, BotanicalCorner, Flourish } from "./Ornaments";
import { ArrowDown } from "./icons";

export function Hero() {
  const reduce = useReducedMotion();
  const { first, second } = coupleNames();

  return (
    <section
      id="top"
      tabIndex={-1}
      className="relative flex min-h-[100svh] flex-col overflow-hidden outline-none"
      aria-labelledby="hero-title"
    >
      {/* Paper, light and botanical atmosphere */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_18%,rgba(255,251,243,.95),transparent_55%),radial-gradient(ellipse_at_85%_78%,rgba(223,229,217,.6),transparent_52%)]" />
        <ArchOutline className="absolute -right-[12%] top-[8%] hidden h-[82%] w-auto text-gold/25 lg:block" />
        <BotanicalCorner className="absolute -left-10 -top-10 h-64 w-44 text-sage/25 sm:h-80 sm:w-56 lg:left-0 lg:top-10" />
        <BotanicalCorner flip className="absolute -bottom-8 -right-8 h-64 w-44 text-gold/25 sm:h-80 sm:w-56 lg:bottom-2 lg:right-2" />
        <div className="absolute left-1/2 top-0 h-px w-[76%] -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/35 to-transparent" />
      </div>

      <div className="container-editorial relative z-10 grid flex-1 items-center gap-10 pb-24 pt-24 sm:pt-28 lg:grid-cols-12 lg:gap-8 lg:pb-28 lg:pt-32">
        <div className="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left">
          <motion.p
            className="eyebrow flex items-center gap-3"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            <span className="h-px w-7 bg-gold/60" aria-hidden="true" />
            The reception celebration of
            <span className="h-px w-7 bg-gold/60 lg:hidden" aria-hidden="true" />
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full"
          >
            <h1
              id="hero-title"
              className="mt-5 flex flex-wrap items-baseline justify-center gap-x-[0.14em] font-serif text-[clamp(4.2rem,17vw,8.6rem)] leading-[0.9] tracking-[-0.045em] text-ink lg:justify-start"
              aria-label={`${first} and ${second}`}
            >
              <span className="inline-block">{first}</span>
              <span
                aria-hidden="true"
                className="inline-block font-serif italic text-[0.42em] leading-none text-gold"
              >
                &amp;
              </span>
              <span className="inline-block">{second}</span>
            </h1>
          </motion.div>

          <motion.div
            className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[0.66rem] uppercase tracking-[0.25em] text-muted sm:text-[0.7rem] lg:justify-start"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.55 }}
          >
            <span>{wedding.wedding.weekday}</span>
            <span className="h-3 w-px bg-gold/40" aria-hidden="true" />
            <span>{wedding.wedding.longDate}</span>
            <span className="h-3 w-px bg-gold/40" aria-hidden="true" />
            <span>{wedding.wedding.city}</span>
          </motion.div>

          <motion.div
            className="mt-7 hidden max-w-md lg:block"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.7 }}
          >
            <Flourish className="mb-5 h-7 w-44 text-gold/70" />
            <p className="text-[0.98rem] leading-[1.9] text-muted">{wedding.couple.welcome}</p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <a href="#invitation" className="btn btn-primary">
                Explore the invitation
                <ArrowDown width={14} height={14} />
              </a>
              <a
                href="#rsvp"
                className="ornament-link text-[0.64rem] uppercase tracking-[0.24em] text-ink/75 hover:text-ink"
              >
                RSVP
              </a>
            </div>
          </motion.div>
        </div>

        {/* Portrait arch */}
        <motion.div
          className="relative mx-auto w-[min(64vw,292px)] lg:col-span-5 lg:w-full lg:max-w-[400px]"
          initial={reduce ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.15, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="absolute -inset-2 arch border border-gold/30" aria-hidden="true" />
          <div className="absolute -inset-4 arch border border-gold/10" aria-hidden="true" />
          <div className="arch relative overflow-hidden border border-gold/45 bg-champagne p-[5px] shadow-[0_36px_80px_-46px_rgba(51,44,38,.65)]">
            <div className="arch relative overflow-hidden">
              <img
                src={asset("/images/hero.webp")}
                alt="Abinaya and Mukesh"
                width={1200}
                height={1500}
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/5] w-full object-cover"
                style={{ objectPosition: "35% center" }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-white/5"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-ink/70 via-ink/25 to-transparent px-5 pb-5 pt-16 text-paper">
                <span className="text-[0.55rem] uppercase tracking-[0.24em]">With love</span>
                <Monogram size="sm" className="border-paper/40 text-paper" />
              </div>
            </div>
          </div>
          <p className="mt-5 text-center text-[0.58rem] uppercase tracking-[0.24em] text-muted/80">
            {wedding.wedding.venue}
          </p>
        </motion.div>
      </div>

      <motion.a
        href="#invitation"
        className="absolute inset-x-0 bottom-6 z-10 mx-auto flex w-fit flex-col items-center gap-2 text-muted transition-colors hover:text-ink"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.15, duration: 0.8 }}
        aria-label="Scroll to the invitation"
      >
        <span className="text-[0.56rem] uppercase tracking-[0.32em]">Scroll to explore</span>
        <motion.span
          aria-hidden="true"
          animate={reduce ? undefined : { y: [0, 5, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          className="flex h-8 w-5 items-start justify-center rounded-full border border-gold/40 pt-1.5"
        >
          <span className="h-1.5 w-px bg-gold" />
        </motion.span>
      </motion.a>
    </section>
  );
}
