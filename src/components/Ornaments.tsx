import type { SVGProps } from "react";

type OrnamentProps = SVGProps<SVGSVGElement> & { flip?: boolean };

/**
 * Hand-drawn botanical linework. Everything uses currentColor so it can be
 * tinted with the theme palette from a parent element.
 */
export function BotanicalCorner({ flip = false, className, style, ...props }: OrnamentProps) {
  return (
    <svg
      viewBox="0 0 220 300"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ transform: flip ? "scaleX(-1)" : undefined, ...style }}
      {...props}
    >
      <path d="M8 292C24 232 18 178 54 142c27-27 63-40 108-41" opacity=".85" />
      <path d="M54 142c-5-26-19-46-42-60M54 142c24-22 40-47 46-78M54 142c-1 21 5 40 18 55" opacity=".65" />
      <path d="M61 148c22-2 42 3 60 16M61 148c-18 8-31 21-38 39" opacity=".5" />
      <g fill="currentColor" fillOpacity=".07">
        <path d="M74 92c11-18 25-31 42-40-3 20-13 36-31 48-6 4-10 2-11-8Z" />
        <path d="M40 143c-18 10-30 24-38 44 20-1 35-10 45-27 4-8 1-13-7-17Z" />
        <path d="M92 151c18-11 37-15 58-10-9 17-23 27-43 29-9 1-14-5-15-19Z" />
        <path d="M52 208c-12 13-23 21-37 25 5-17 15-28 30-33 7-2 11 1 7 8Z" />
        <path d="M120 55c14-12 29-17 47-15-7 15-19 24-36 26-8 1-12-3-11-11Z" />
      </g>
      <g fill="currentColor">
        <circle cx="47" cy="120" r="1.8" />
        <circle cx="82" cy="76" r="1.5" />
        <circle cx="117" cy="44" r="1.6" />
        <circle cx="27" cy="190" r="1.4" />
      </g>
      <g transform="translate(148 98)">
        <path d="M0 0c-9-16-3-32 12-40 13 10 16 27 5 42Z" fill="currentColor" fillOpacity=".06" />
        <path d="M0 0c16-10 32-4 40 11-10 13-27 16-42 5Z" fill="currentColor" fillOpacity=".06" />
        <path d="M0 0c-16 9-32 3-40-12 10-13 27-16 42-5Z" fill="currentColor" fillOpacity=".06" />
        <path d="M0 0c-9 16-3 32 12 40C25 30 28 13 17-2Z" fill="currentColor" fillOpacity=".06" />
        <circle r="4.2" fill="currentColor" fillOpacity=".18" />
        <circle r="1.5" fill="currentColor" />
      </g>
    </svg>
  );
}

export function Flourish({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 360 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      <path d="M2 20h112" opacity=".55" />
      <path d="M246 20h112" opacity=".55" />
      <path d="M114 20c16 0 22-11 32-11 9 0 13 7 22 7" opacity=".8" />
      <path d="M246 20c-16 0-22 11-32 11-9 0-13-7-22-7" opacity=".8" />
      <path d="M114 20c16 0 22 11 32 11 9 0 13-7 22-7" opacity=".45" />
      <path d="M246 20c-16 0-22-11-32-11-9 0-13 7-22 7" opacity=".45" />
      <path d="M180 9c6 5 6 17 0 22-6-5-6-17 0-22Z" fill="currentColor" fillOpacity=".1" />
      <circle cx="180" cy="20" r="2.4" fill="currentColor" stroke="none" />
      <circle cx="139" cy="20" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="221" cy="20" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LeafSprig({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 90 170"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      <path d="M45 168C36 130 40 96 52 64c7-19 17-35 31-49" />
      {Array.from({ length: 9 }).map((_, i) => {
        const y = 30 + i * 14;
        const side = i % 2 === 0 ? 1 : -1;
        return (
          <ellipse
            key={i}
            cx={46 + side * 12}
            cy={y}
            rx="12"
            ry="5"
            transform={`rotate(${side * -38} ${46 + side * 12} ${y})`}
            fill="currentColor"
            fillOpacity=".08"
          />
        );
      })}
    </svg>
  );
}

export function ArchOutline({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 420 560"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      <path d="M10 558V220C10 104 100 14 210 14s200 90 200 206v338" opacity=".7" />
      <path d="M26 558V220C26 112 108 30 210 30s184 82 184 190v338" opacity=".45" />
      <path d="M210 14v544" opacity=".18" />
    </svg>
  );
}

export function DiamondMark({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      <path d="m12 2 10 10-10 10L2 12 12 2Z" />
      <path d="m12 7 5 5-5 5-5-5 5-5Z" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
