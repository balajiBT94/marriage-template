import { useRef, useState, type FormEvent } from "react";
import { wedding } from "../config/wedding";
import type { Attendance, RsvpResult } from "../lib/rsvp";
import { isDemoMode, submitRsvp, validateRsvp } from "../lib/rsvp";
import { shareInvitation } from "../lib/share";
import { Reveal } from "./Reveal";
import { BotanicalCorner, Flourish } from "./Ornaments";
import { Monogram } from "./Monogram";
import {
  ArrowRight,
  CheckIcon,
  LotusIcon,
  PhoneIcon,
  ShareIcon,
} from "./icons";

type FormState = {
  name: string;
  phone: string;
  attending: Attendance | "";
  attendees: number;
  message: string;
  website: string;
};

const initialState: FormState = {
  name: "",
  phone: "",
  attending: "",
  attendees: 1,
  message: "",
  website: "",
};

export function Rsvp() {
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<RsvpResult | null>(null);
  const [serverError, setServerError] = useState("");
  const mountedAt = useRef(Date.now());
  const successRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const demo = isDemoMode();
  const deadlinePassed = Boolean(
    wedding.rsvp.deadlineISO && new Date(wedding.rsvp.deadlineISO).getTime() < Date.now(),
  );

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      });
    }
    if (serverError) setServerError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setServerError("");

    const nextErrors = validateRsvp({
      name: form.name,
      phone: form.phone,
      attending: form.attending || "no",
      attendees: form.attendees,
      message: form.message,
      maxAttendees: wedding.rsvp.maxAttendees,
      askForPhone: wedding.rsvp.askForPhone,
    });
    if (!form.attending) {
      nextErrors.attending = "Please let us know whether you can join us.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      const field = document.getElementById(`rsvp-${first}`);
      field?.focus({ preventScroll: false });
      return;
    }

    setSubmitting(true);
    const outcome = await submitRsvp({
      name: form.name,
      phone: form.phone,
      attending: form.attending as Attendance,
      attendees: form.attending === "yes" ? form.attendees : 0,
      message: form.message,
      website: form.website,
      elapsedMs: Date.now() - mountedAt.current,
    });

    setSubmitting(false);
    setResult(outcome);
    if (!outcome.ok) {
      setServerError(outcome.error);
      window.setTimeout(() => errorRef.current?.focus(), 50);
      return;
    }
    window.setTimeout(() => {
      successRef.current?.focus();
      successRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };

  const success = result?.ok ? result : null;
  const invited = form.attending === "yes";

  return (
    <section
      id="rsvp"
      aria-labelledby="rsvp-title"
      className="relative overflow-hidden bg-[linear-gradient(180deg,#f7efe5_0%,#f1e2d9_46%,#f5ebdf_100%)] section-pad"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-16 bottom-0 h-80 w-56 text-sage/20">
          <BotanicalCorner className="h-full w-full" />
        </div>
        <div className="absolute -right-14 top-10 h-72 w-52 text-gold/25">
          <BotanicalCorner flip className="h-full w-full" />
        </div>
      </div>

      <div className="container-editorial relative z-10 grid gap-12 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-5 lg:pt-6">
          <p className="eyebrow">{wedding.rsvp.eyebrow}</p>
          <h2
            id="rsvp-title"
            className="mt-4 font-serif text-[clamp(2.7rem,6vw,4.5rem)] leading-[0.98] tracking-[-0.03em] text-ink"
          >
            {wedding.rsvp.title}
          </h2>
          <Flourish className="mt-6 h-7 w-44 text-gold/70" />
          <p className="mt-6 max-w-md text-[0.96rem] leading-[1.9] text-muted">
            {wedding.rsvp.intro}
          </p>

          <div className="mt-8 max-w-sm border border-gold/25 bg-paper/45 px-5 py-5">
            <p className="text-[0.56rem] uppercase tracking-[0.24em] text-goldink">
              Please reply by
            </p>
            <p className="mt-2 font-serif text-[1.65rem] leading-none text-ink">
              {wedding.rsvp.deadlineLabel}
            </p>
            <p className="mt-3 text-[0.72rem] leading-relaxed text-muted">
              One response per family is perfect. This helps us plan the seating and the feast.
            </p>
          </div>

          <div className="mt-8 flex items-start gap-3 text-[0.78rem] leading-relaxed text-muted">
            <LotusIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <p>
              No account, no app, no sign-in — just your reply. Your details stay private and are
              visible only to the couple&apos;s families.
            </p>
          </div>

          {wedding.contacts[0] && (
            <div className="mt-7 text-[0.78rem] text-muted">
              Need help? Call{" "}
              <a
                href={`tel:${wedding.contacts[0].phone}`}
                className="inline-flex items-center gap-1.5 text-ink underline decoration-gold/40 underline-offset-4 transition-colors hover:text-sage"
              >
                <PhoneIcon width={13} height={13} />
                {wedding.contacts[0].name}
              </a>
            </div>
          )}
        </Reveal>

        <Reveal className="lg:col-span-6 lg:col-start-7" delay={0.08}>
          <div className="paper-card relative p-6 sm:p-9 lg:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute inset-2.5 border border-gold/15" />

            {success ? (
              <div className="relative flex min-h-[28rem] flex-col items-center justify-center py-8 text-center">
                <Monogram size="lg" className="mb-6" />
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-sage/30 bg-sage-light/60 text-sage">
                  <CheckIcon width={22} height={22} />
                </span>
                <h3
                  ref={successRef}
                  tabIndex={-1}
                  className="mt-6 font-serif text-[2.2rem] leading-tight text-ink outline-none sm:text-[2.6rem]"
                >
                  {invited ? "We can’t wait to see you" : "Thank you for letting us know"}
                </h3>
                <p className="mt-4 max-w-sm text-[0.92rem] leading-[1.85] text-muted">
                  Your response is safely with the family.
                  {invited
                    ? ` ${form.attendees} ${form.attendees === 1 ? "guest" : "guests"} will be joining us — we are so glad.`
                    : " We will miss you, but we are grateful for your love and blessings."}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2 text-[0.65rem] text-muted">
                  {success.reference && (
                    <span className="rounded-full border border-gold/25 px-3 py-1.5">
                      Reference {success.reference}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sage/25 bg-sage-light/40 px-3 py-1.5 text-sage">
                    <CheckIcon width={11} height={11} /> Received
                  </span>
                </div>

                {success.demo && (
                  <p className="mt-6 border border-amber-700/20 bg-amber-50 px-4 py-3 text-left text-[0.72rem] leading-relaxed text-amber-900/80">
                    <strong className="font-medium">Preview mode.</strong> This response was saved
                    on this device only. Connect a Google Apps Script endpoint to deliver real
                    responses to the private Google Sheet.
                  </p>
                )}

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <a href="#celebrations" className="btn btn-primary !min-h-[2.6rem] !text-[0.6rem]">
                    See the celebrations
                  </a>
                  <button
                    type="button"
                    onClick={() => shareInvitation()}
                    className="btn btn-outline !min-h-[2.6rem] !text-[0.6rem]"
                  >
                    <ShareIcon width={14} height={14} />
                    Share the invitation
                  </button>
                </div>
              </div>
            ) : deadlinePassed ? (
              <div className="relative flex min-h-[24rem] flex-col items-center justify-center py-10 text-center">
                <Monogram size="lg" />
                <h3 className="mt-6 font-serif text-[2rem] text-ink">The RSVP window has closed</h3>
                <p className="mt-3 max-w-sm text-[0.9rem] leading-relaxed text-muted">
                  We would still love to hear from you. Please call the family and we will make a
                  place for you.
                </p>
                {wedding.contacts[0] && (
                  <a
                    href={`tel:${wedding.contacts[0].phone}`}
                    className="btn btn-primary mt-6 !min-h-[2.6rem] !text-[0.6rem]"
                  >
                    <PhoneIcon width={14} height={14} />
                    {wedding.contacts[0].phoneDisplay}
                  </a>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="relative">
                <div className="mb-7">
                  <p className="eyebrow !text-[0.58rem]">Your reply</p>
                  <p className="mt-2 text-[0.78rem] leading-relaxed text-muted">
                    A family representative can respond for everyone in the household.
                  </p>
                </div>

                {serverError && (
                  <div
                    ref={errorRef}
                    tabIndex={-1}
                    role="alert"
                    aria-live="assertive"
                    className="mb-6 border border-[#a35c4f]/30 bg-[#f7e7e2] px-4 py-3 text-[0.8rem] leading-relaxed text-[#7a3b31] outline-none"
                  >
                    <p>{serverError}</p>
                    {wedding.contacts[0] && (
                      <a
                        href={`tel:${wedding.contacts[0].phone}`}
                        className="mt-2 inline-flex items-center gap-1.5 underline decoration-[#7a3b31]/40 underline-offset-4"
                      >
                        <PhoneIcon width={12} height={12} />
                        Call {wedding.contacts[0].name}
                      </a>
                    )}
                  </div>
                )}

                <div className="space-y-5">
                  <div>
                    <label htmlFor="rsvp-name" className="field-label">
                      Guest / family name <span className="text-gold">*</span>
                    </label>
                    <input
                      id="rsvp-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      maxLength={80}
                      required
                      value={form.name}
                      onChange={(event) => update("name", event.target.value)}
                      className="field"
                      placeholder="e.g. The Raghavan family"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "rsvp-name-error" : undefined}
                    />
                    {errors.name && (
                      <p id="rsvp-name-error" className="mt-1.5 text-[0.74rem] text-[#8a4438]">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {wedding.rsvp.askForPhone && (
                    <div>
                      <label htmlFor="rsvp-phone" className="field-label">
                        Mobile number <span className="normal-case tracking-normal text-muted/70">(optional)</span>
                      </label>
                      <input
                        id="rsvp-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        maxLength={20}
                        value={form.phone}
                        onChange={(event) => update("phone", event.target.value)}
                        className="field"
                        placeholder="+91 98400 00000"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? "rsvp-phone-error" : "rsvp-phone-hint"}
                      />
                      {errors.phone ? (
                        <p id="rsvp-phone-error" className="mt-1.5 text-[0.74rem] text-[#8a4438]">
                          {errors.phone}
                        </p>
                      ) : (
                        <p id="rsvp-phone-hint" className="mt-1.5 text-[0.68rem] text-muted/70">
                          Only used if we need to reach you about the celebrations.
                        </p>
                      )}
                    </div>
                  )}

                  <fieldset>
                    <legend className="field-label">
                      Will you be joining us? <span className="text-gold">*</span>
                    </legend>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <label
                        className={`group relative cursor-pointer border px-4 py-3.5 transition-all duration-300 ${
                          form.attending === "yes"
                            ? "border-sage/60 bg-sage-light/35 shadow-[0_0_0_3px_rgba(111,128,104,.08)]"
                            : "border-gold/25 bg-paper/40 hover:border-gold/45"
                        }`}
                      >
                        <input
                          id="rsvp-attending"
                          type="radio"
                          name="attending"
                          value="yes"
                          checked={form.attending === "yes"}
                          onChange={() => update("attending", "yes")}
                          className="sr-only"
                        />
                        <span className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                              invited ? "border-sage bg-sage text-paper" : "border-gold/40 text-transparent"
                            }`}
                          >
                            <CheckIcon width={11} height={11} />
                          </span>
                          <span>
                            <span className="block font-serif text-[1.08rem] text-ink">
                              Joyfully accepts
                            </span>
                            <span className="mt-0.5 block text-[0.68rem] leading-snug text-muted">
                              I&apos;ll be there to celebrate
                            </span>
                          </span>
                        </span>
                      </label>

                      <label
                        className={`group relative cursor-pointer border px-4 py-3.5 transition-all duration-300 ${
                          form.attending === "no"
                            ? "border-blush/70 bg-blush-light/40 shadow-[0_0_0_3px_rgba(217,170,160,.08)]"
                            : "border-gold/25 bg-paper/40 hover:border-gold/45"
                        }`}
                      >
                        <input
                          type="radio"
                          name="attending"
                          value="no"
                          checked={form.attending === "no"}
                          onChange={() => update("attending", "no")}
                          className="sr-only"
                        />
                        <span className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                              form.attending === "no"
                                ? "border-blush bg-blush text-paper"
                                : "border-gold/40 text-transparent"
                            }`}
                          >
                            <CheckIcon width={11} height={11} />
                          </span>
                          <span>
                            <span className="block font-serif text-[1.08rem] text-ink">
                              Regretfully declines
                            </span>
                            <span className="mt-0.5 block text-[0.68rem] leading-snug text-muted">
                              Sending love from afar
                            </span>
                          </span>
                        </span>
                      </label>
                    </div>
                    {errors.attending && (
                      <p className="mt-1.5 text-[0.74rem] text-[#8a4438]" role="alert">
                        {errors.attending}
                      </p>
                    )}
                  </fieldset>

                  {invited && (
                    <div className="animate-[fadeIn_.35s_ease]">
                      <label htmlFor="rsvp-attendees" className="field-label">
                        Number of attendees <span className="text-gold">*</span>
                      </label>
                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-stretch border border-gold/30 bg-paper/50">
                          <button
                            type="button"
                            onClick={() => update("attendees", Math.max(1, form.attendees - 1))}
                            disabled={form.attendees <= 1}
                            className="flex w-11 items-center justify-center text-lg text-ink transition-colors hover:bg-gold/10 disabled:opacity-30"
                            aria-label="Decrease number of attendees"
                          >
                            −
                          </button>
                          <input
                            id="rsvp-attendees"
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={wedding.rsvp.maxAttendees}
                            value={form.attendees}
                            onChange={(event) => {
                              const next = Number(event.target.value);
                              update(
                                "attendees",
                                Number.isFinite(next)
                                  ? Math.min(wedding.rsvp.maxAttendees, Math.max(1, Math.round(next)))
                                  : 1,
                              );
                            }}
                            className="w-12 appearance-none border-x border-gold/20 bg-transparent py-2.5 text-center font-serif text-lg text-ink outline-none [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                            aria-invalid={Boolean(errors.attendees)}
                            aria-describedby={errors.attendees ? "rsvp-attendees-error" : undefined}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              update(
                                "attendees",
                                Math.min(wedding.rsvp.maxAttendees, form.attendees + 1),
                              )
                            }
                            disabled={form.attendees >= wedding.rsvp.maxAttendees}
                            className="flex w-11 items-center justify-center text-lg text-ink transition-colors hover:bg-gold/10 disabled:opacity-30"
                            aria-label="Increase number of attendees"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-[0.68rem] leading-tight text-muted">
                          including yourself
                          <br />
                          <span className="text-muted/60">up to {wedding.rsvp.maxAttendees}</span>
                        </span>
                      </div>
                      {errors.attendees && (
                        <p id="rsvp-attendees-error" className="mt-1.5 text-[0.74rem] text-[#8a4438]">
                          {errors.attendees}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <label htmlFor="rsvp-message" className="field-label">
                      A note or blessing{" "}
                      <span className="normal-case tracking-normal text-muted/70">(optional)</span>
                    </label>
                    <textarea
                      id="rsvp-message"
                      name="message"
                      rows={3}
                      maxLength={600}
                      value={form.message}
                      onChange={(event) => update("message", event.target.value)}
                      className="field resize-y"
                      placeholder={wedding.rsvp.messagePlaceholder}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? "rsvp-message-error" : "rsvp-message-count"}
                    />
                    <div className="mt-1 flex items-start justify-between gap-3">
                      {errors.message ? (
                        <p id="rsvp-message-error" className="text-[0.74rem] text-[#8a4438]">
                          {errors.message}
                        </p>
                      ) : (
                        <span />
                      )}
                      <p id="rsvp-message-count" className="shrink-0 text-[0.65rem] text-muted/60">
                        {form.message.length}/600
                      </p>
                    </div>
                  </div>
                </div>

                {/* Honeypot — hidden from real guests, irresistible to bots. */}
                <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                  <label htmlFor="rsvp-website">Leave this field empty</label>
                  <input
                    id="rsvp-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(event) => update("website", event.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary mt-7 w-full !min-h-[3.2rem]"
                >
                  {submitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border border-paper/30 border-t-paper" />
                      Sending your reply…
                    </>
                  ) : (
                    <>
                      Send our RSVP
                      <ArrowRight width={15} height={15} />
                    </>
                  )}
                </button>

                <p className="mt-4 text-center text-[0.64rem] leading-relaxed text-muted/70">
                  {demo
                    ? "Preview mode — this form is not yet connected to Google Sheets."
                    : "Your response goes directly to the family’s private Google Sheet."}
                </p>
                {demo && (
                  <p className="mt-1 text-center text-[0.6rem] text-amber-800/70">
                    Add VITE_RSVP_ENDPOINT to connect the RSVP endpoint.
                  </p>
                )}
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
