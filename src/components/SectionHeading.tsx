import type { ReactNode } from "react";
import { Flourish } from "./Ornaments";
import { Reveal } from "./Reveal";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "center",
  light = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: string;
  align?: "center" | "left";
  light?: boolean;
}) {
  const centered = align === "center";
  return (
    <Reveal className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && (
        <p className={`eyebrow ${light ? "!text-gold-soft" : ""}`}>{eyebrow}</p>
      )}
      <h2
        className={`mt-4 font-serif text-[clamp(2.4rem,6vw,4.4rem)] leading-[1.02] tracking-[-0.025em] ${
          light ? "text-paper" : "text-ink"
        }`}
      >
        {title}
      </h2>
      {centered && (
        <Flourish
          className={`mx-auto mt-6 h-8 w-40 ${light ? "text-gold-soft/80" : "text-gold/80"}`}
        />
      )}
      {intro && (
        <p
          className={`mt-5 text-[0.98rem] leading-[1.85] sm:text-[1.03rem] ${
            light ? "text-paper/75" : "text-muted"
          } ${centered ? "mx-auto max-w-xl" : "max-w-xl"}`}
        >
          {intro}
        </p>
      )}
    </Reveal>
  );
}
