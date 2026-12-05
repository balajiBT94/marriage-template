import type { ElementType } from "react";
import { wedding } from "../config/wedding";
import { coupleNames } from "../lib/site";

type CoupleNamesProps = {
  className?: string;
  ampersandClassName?: string;
  as?: ElementType;
  separator?: boolean;
};

/** Renders the couple's names with an italic serif ampersand. */
export function CoupleNames({
  className = "",
  ampersandClassName = "",
  as: Tag = "span",
  separator = true,
}: CoupleNamesProps) {
  const { first, second } = coupleNames();
  return (
    <Tag className={`inline-flex flex-wrap items-baseline justify-center gap-x-[0.16em] ${className}`}>
      <span>{first}</span>
      {separator && (
        <span
          className={`font-serif italic text-gold ${ampersandClassName}`}
          aria-label="and"
        >
          &amp;
        </span>
      )}
      <span>{second}</span>
    </Tag>
  );
}

export function CoupleNamesFull({ className = "" }: { className?: string }) {
  const { bride, groom, order } = wedding.couple;
  const [one, two] = order === "groom-first" ? [groom, bride] : [bride, groom];
  return (
    <span className={`inline-flex flex-col items-center ${className}`}>
      <span>{one.fullName}</span>
      <span className="my-1 font-serif italic text-gold text-[0.48em] leading-none">&amp;</span>
      <span>{two.fullName}</span>
    </span>
  );
}
