import { useCountdown } from "../hooks/useCountdown";
import { wedding } from "../config/wedding";
import { ArchOutline, BotanicalCorner, Flourish } from "./Ornaments";
import { Reveal } from "./Reveal";

const units = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Minutes" },
  { key: "seconds", label: "Seconds" },
] as const;

export function Countdown() {
  const countdown = useCountdown(wedding.wedding.dateISO);
  const accessible = countdown.isPast
    ? "The wedding day has arrived."
    : `${countdown.days} days, ${countdown.hours} hours, ${countdown.minutes} minutes until the wedding.`;

  return (
    <section
      id="countdown"
      aria-labelledby="countdown-title"
      className="relative overflow-hidden bg-[linear-gradient(135deg,#44503f_0%,#56664f_48%,#3f4b3b_100%)] py-20 text-paper sm:py-24"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-1/2 h-[130%] w-72 -translate-y-1/2 text-paper/[0.07]">
          <BotanicalCorner className="h-full w-full" />
        </div>
        <div className="absolute -right-20 top-1/2 h-[130%] w-72 -translate-y-1/2 text-paper/[0.07]">
          <BotanicalCorner flip className="h-full w-full" />
        </div>
        <ArchOutline className="absolute left-1/2 top-1/2 h-[150%] w-auto -translate-x-1/2 -translate-y-1/2 text-gold-soft/[0.12]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-soft/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-soft/40 to-transparent" />
      </div>

      <div className="container-editorial relative z-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-[0.62rem] uppercase tracking-[0.32em] text-gold-soft">
            Counting the moments
          </p>
          <h2
            id="countdown-title"
            className="mt-4 font-serif text-[clamp(2.3rem,6vw,3.8rem)] leading-tight text-paper"
          >
            {countdown.isPast ? "Today is the day" : "Counting down to the celebration"}
          </h2>
          <Flourish className="mx-auto mt-5 h-7 w-40 text-gold-soft/70" />

          {countdown.isPast ? (
            <div className="mt-10">
              <p className="mx-auto max-w-xl font-serif text-[1.35rem] italic leading-relaxed text-paper/90 sm:text-[1.55rem]">
                {wedding.wedding.afterMessage}
              </p>
              <p className="mt-6 text-[0.64rem] uppercase tracking-[0.3em] text-gold-soft">
                {wedding.theme.hashtag}
              </p>
            </div>
          ) : (
            <>
              <div
                className="mx-auto mt-9 grid max-w-2xl grid-cols-4 gap-2 sm:gap-4"
                role="timer"
                aria-label={accessible}
              >
                {units.map((unit, index) => (
                  <div
                    key={unit.key}
                    className="relative border border-paper/15 bg-paper/[0.035] px-1 py-5 sm:px-4 sm:py-6"
                  >
                    <span className="absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-gold-soft/60 to-transparent" />
                    <span className="block font-serif text-[clamp(2rem,7vw,3.7rem)] leading-none tabular-nums tracking-[-0.03em] text-paper">
                      {String(countdown[unit.key]).padStart(2, "0")}
                    </span>
                    <span className="mt-3 block text-[0.5rem] uppercase tracking-[0.22em] text-paper/55 sm:text-[0.56rem]">
                      {unit.label}
                    </span>
                    {index < units.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute -right-1 top-1/2 hidden h-3 w-px -translate-y-1/2 bg-gold-soft/40 sm:block"
                      />
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-6 text-[0.6rem] uppercase tracking-[0.24em] text-paper/45">
                {wedding.wedding.longDate} · {wedding.wedding.timeLabel} IST
              </p>
            </>
          )}
        </Reveal>
      </div>
    </section>
  );
}
