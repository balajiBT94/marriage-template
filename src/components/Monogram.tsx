import { wedding } from "../config/wedding";

const sizes = {
  sm: { box: "h-9 w-9", text: "text-[0.72rem]", ring: "inset-[3px]" },
  md: { box: "h-14 w-14", text: "text-[1rem]", ring: "inset-[4px]" },
  lg: { box: "h-20 w-20", text: "text-[1.35rem]", ring: "inset-[5px]" },
  xl: { box: "h-28 w-28", text: "text-[1.7rem]", ring: "inset-[7px]" },
};

export function Monogram({
  size = "md",
  className = "",
}: {
  size?: keyof typeof sizes;
  className?: string;
}) {
  const s = sizes[size];
  return (
    <span
      className={`relative inline-flex ${s.box} items-center justify-center rounded-full border border-gold/50 text-ink ${className}`}
      aria-hidden="true"
    >
      <span className={`absolute ${s.ring} rounded-full border border-gold/25`} />
      <span className={`font-serif leading-none tracking-[0.04em] ${s.text}`}>
        {wedding.theme.monogram}
      </span>
    </span>
  );
}
