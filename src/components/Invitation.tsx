import { wedding } from "../config/wedding";
import { CoupleNamesFull } from "./CoupleNames";
import { BotanicalCorner, DiamondMark, Flourish } from "./Ornaments";
import { Reveal } from "./Reveal";

export function Invitation() {
  return (
    <section
      id="invitation"
      aria-labelledby="invitation-title"
      className="relative overflow-hidden bg-[linear-gradient(180deg,var(--palette-cream)_0%,#f7efe5_48%,var(--palette-cream)_100%)] section-pad"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-28 top-16 h-80 w-60 text-sage/20">
          <BotanicalCorner className="h-full w-full" />
        </div>
        <div className="absolute -right-24 bottom-0 h-80 w-60 text-gold/25">
          <BotanicalCorner flip className="h-full w-full" />
        </div>
        <div className="absolute left-1/2 top-12 h-px w-40 -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      </div>

      <div className="container-editorial relative z-10">
        <Reveal>
          <div className="paper-card relative mx-auto max-w-3xl px-6 py-14 sm:px-12 sm:py-20 lg:px-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 border border-gold/20 sm:inset-4"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/35 to-transparent"
            />

            <div className="relative flex flex-col items-center text-center">
              {wedding.invitation.tamilBlessing && (
                <p className="font-tamil text-[1.15rem] leading-relaxed text-goldink sm:text-[1.3rem]">
                  {wedding.invitation.tamilBlessing}
                </p>
              )}

              <Flourish className="mt-5 h-7 w-40 text-gold/70" />

              <p className="eyebrow mt-5">{wedding.invitation.blessing}</p>

              <h2
                id="invitation-title"
                className="mt-7 font-serif text-[clamp(2.6rem,8.5vw,4.9rem)] leading-[0.98] tracking-[-0.035em] text-ink"
              >
                <CoupleNamesFull />
              </h2>

              <p className="mt-6 max-w-md font-serif text-[1.15rem] italic leading-relaxed text-muted sm:text-[1.3rem]">
                {wedding.invitation.eyebrow}
                <br />
                <span className="not-italic">{wedding.invitation.headline}</span>
              </p>

              <div className="mt-10 w-full border-y border-gold/20 py-7">
                <p className="font-serif text-[1.02rem] italic text-goldink sm:text-[1.15rem]">
                  {wedding.families.jointLine}
                </p>
                <div className="mt-4 grid gap-4 text-[0.86rem] leading-relaxed text-muted sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-6">
                  <p>
                    <span className="block text-[0.58rem] uppercase tracking-[0.24em] text-ink/55">
                      {wedding.couple.bride.role === "bride" ? "The bride" : "The groom"}
                    </span>
                    {wedding.couple.bride.parents}
                  </p>
                  <DiamondMark className="mx-auto hidden h-3.5 w-3.5 text-gold/60 sm:block" />
                  <p>
                    <span className="block text-[0.58rem] uppercase tracking-[0.24em] text-ink/55">
                      {wedding.couple.groom.role === "groom" ? "The groom" : "The bride"}
                    </span>
                    {wedding.couple.groom.parents}
                  </p>
                </div>
              </div>

              <div className="mt-9 space-y-4 text-[0.94rem] leading-[1.95] text-muted sm:text-[0.98rem]">
                {wedding.invitation.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)} className="mx-auto max-w-lg">
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="mt-10 w-full max-w-xl border border-gold/25 bg-paper/45 px-5 py-6 sm:px-8">
                <div className="grid gap-5 text-center sm:grid-cols-3 sm:divide-x sm:divide-gold/20">
                  <div className="sm:px-2">
                    <p className="text-[0.55rem] uppercase tracking-[0.26em] text-goldink">The day</p>
                    <p className="mt-2 font-serif text-[1.15rem] leading-tight text-ink">
                      {wedding.wedding.weekday}
                      <br />
                      {wedding.wedding.longDate}
                    </p>
                  </div>
                  <div className="sm:px-2">
                    <p className="text-[0.55rem] uppercase tracking-[0.26em] text-goldink">Muhurtham</p>
                    <p className="mt-2 font-serif text-[1.15rem] leading-tight text-ink">
                      {wedding.wedding.timeLabel}
                      <br />
                      <span className="text-[0.78rem] text-muted">IST</span>
                    </p>
                  </div>
                  <div className="sm:px-2">
                    <p className="text-[0.55rem] uppercase tracking-[0.26em] text-goldink">Where</p>
                    <p className="mt-2 font-serif text-[1.12rem] leading-tight text-ink">
                      {wedding.wedding.venue.split(",")[0]}
                      <br />
                      <span className="text-[0.78rem] text-muted">{wedding.wedding.city}</span>
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-9 font-serif text-[1.25rem] italic text-ink/85">
                {wedding.invitation.closing}
              </p>
              <p className="mt-2 text-[0.66rem] uppercase tracking-[0.24em] text-muted">
                {wedding.families.brideFamily} &amp; {wedding.families.groomFamily}
              </p>
              <p className="mt-6 text-[0.72rem] italic text-goldink">{wedding.invitation.rsvpBy}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
