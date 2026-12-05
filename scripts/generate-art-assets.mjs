/**
 * Generates the placeholder botanical artwork used across the invitation.
 *
 * These are deliberately abstract, illustrated placeholders — not stock
 * photographs of real people. Replace them with the couple's own photographs
 * by following the guide in README.md.
 *
 * Usage: npm run assets
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT = path.resolve("public/images");
const GALLERY = path.join(OUT, "gallery");

const palette = {
  cream: "#f8f3ea",
  paper: "#fdfbf6",
  ink: "#332c26",
  sage: "#6f8068",
  sageDark: "#4f5f52",
  sageLight: "#dfe5d9",
  blush: "#d9aaa0",
  blushLight: "#f2e0da",
  gold: "#b08b52",
  goldDeep: "#8f6d38",
  goldSoft: "#d8bf92",
  champagne: "#ecdec8",
};

/* ------------------------------------------------------------------ */
/* Small SVG helpers                                                   */
/* ------------------------------------------------------------------ */

const rand = (seed) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

function defs() {
  return `
  <defs>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" stitchTiles="stitch" result="noise"/>
      <feColorMatrix in="noise" type="saturate" values="0"/>
    </filter>
    <filter id="blur40"><feGaussianBlur stdDeviation="40"/></filter>
    <filter id="blur18"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter>
    <linearGradient id="goldLine" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${palette.goldSoft}"/>
      <stop offset=".45" stop-color="${palette.gold}"/>
      <stop offset=".7" stop-color="${palette.goldDeep}"/>
      <stop offset="1" stop-color="${palette.goldSoft}"/>
    </linearGradient>
    <radialGradient id="warmGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#fff8e9" stop-opacity=".95"/>
      <stop offset="1" stop-color="#fff8e9" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
}

function grain(w, h, opacity = 0.16) {
  return `<rect width="${w}" height="${h}" filter="url(#grain)" opacity="${opacity}" style="mix-blend-mode:multiply"/>`;
}

function leaf(x, y, size, angle, fill, stroke, opacity = 0.9) {
  const w = size;
  const d = `M 0 0 Q ${w * 0.36} ${-w * 0.46} ${w} 0 Q ${w * 0.36} ${w * 0.46} 0 0 Z`;
  return `<path d="${d}" transform="translate(${x} ${y}) rotate(${angle})" fill="${fill}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="1.1"/>`;
}

function cubic(t, p0, p1, p2, p3) {
  const mt = 1 - t;
  return [
    mt ** 3 * p0[0] + 3 * mt ** 2 * t * p1[0] + 3 * mt * t ** 2 * p2[0] + t ** 3 * p3[0],
    mt ** 3 * p0[1] + 3 * mt ** 2 * t * p1[1] + 3 * mt * t ** 2 * p2[1] + t ** 3 * p3[1],
  ];
}

function tangent(t, p0, p1, p2, p3) {
  const mt = 1 - t;
  const x =
    3 * mt ** 2 * (p1[0] - p0[0]) +
    6 * mt * t * (p2[0] - p1[0]) +
    3 * t ** 2 * (p3[0] - p2[0]);
  const y =
    3 * mt ** 2 * (p1[1] - p0[1]) +
    6 * mt * t * (p2[1] - p1[1]) +
    3 * t ** 2 * (p3[1] - p2[1]);
  return (Math.atan2(y, x) * 180) / Math.PI;
}

function sprig({
  p0,
  p1,
  p2,
  p3,
  leaves = 8,
  size = 46,
  leafFill = "#ffffff",
  leafStroke = palette.gold,
  stroke = palette.gold,
  width = 1.8,
  flip = 1,
  opacity = 0.9,
}) {
  let out = `<path d="M ${p0[0]} ${p0[1]} C ${p1[0]} ${p1[1]}, ${p2[0]} ${p2[1]}, ${p3[0]} ${p3[1]}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`;
  for (let i = 0; i < leaves; i++) {
    const t = 0.18 + (i / (leaves - 1)) * 0.8;
    const [x, y] = cubic(t, p0, p1, p2, p3);
    const a = tangent(t, p0, p1, p2, p3) + flip * (46 + (i % 3) * 7);
    const s = size * (0.72 + ((i * 7) % 5) * 0.08);
    out += leaf(x, y, s, a, leafFill, leafStroke, 0.82);
    if (i % 2 === 0) {
      out += leaf(x, y, s * 0.72, a - flip * 92, leafFill, leafStroke, 0.6);
    }
  }
  return out;
}

function flower(cx, cy, r, petalFill = palette.blushLight, stroke = palette.gold, rotation = 0) {
  let out = `<g transform="translate(${cx} ${cy}) rotate(${rotation})">`;
  for (let i = 0; i < 8; i++) {
    out += `<ellipse cx="0" cy="${-r * 0.55}" rx="${r * 0.34}" ry="${r * 0.68}" transform="rotate(${i * 45})" fill="${petalFill}" fill-opacity=".72" stroke="${stroke}" stroke-width="1.2"/>`;
  }
  for (let i = 0; i < 5; i++) {
    out += `<ellipse cx="0" cy="${-r * 0.27}" rx="${r * 0.2}" ry="${r * 0.4}" transform="rotate(${i * 72 + 22})" fill="${petalFill}" stroke="${stroke}" stroke-width="1"/>`;
  }
  out += `<circle r="${r * 0.2}" fill="${palette.goldSoft}" stroke="${palette.goldDeep}" stroke-width="1"/>`;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    out += `<circle cx="${Math.cos(a) * r * 0.1}" cy="${Math.sin(a) * r * 0.1}" r="${r * 0.022}" fill="${palette.goldDeep}"/>`;
  }
  out += `</g>`;
  return out;
}

function jasmineStem(x, y, length, sway = 40, flowers = 5, scale = 1) {
  let out = `<path d="M ${x} ${y} C ${x + sway} ${y + length * 0.3}, ${x - sway} ${y + length * 0.7}, ${x + sway * 0.4} ${y + length}" fill="none" stroke="${palette.sage}" stroke-width="${2 * scale}" opacity=".65"/>`;
  for (let i = 0; i < flowers; i++) {
    const t = 0.16 + (i / Math.max(1, flowers - 1)) * 0.8;
    const fx = x + Math.sin(t * Math.PI * 1.6) * sway;
    const fy = y + length * t;
    out += `<g transform="translate(${fx} ${fy}) scale(${scale})">`;
    for (let p = 0; p < 5; p++) {
      out += `<ellipse cx="0" cy="-18" rx="10" ry="18" transform="rotate(${p * 72})" fill="#fffdf7" stroke="${palette.goldSoft}" stroke-width="1"/>`;
    }
    out += `<circle r="4.5" fill="${palette.goldSoft}"/></g>`;
  }
  return out;
}

function arch(x, y, w, h) {
  const r = w / 2;
  return `M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z`;
}

function vignette(w, h, strength = 0.22) {
  return `<rect width="${w}" height="${h}" fill="url(#vignette)" opacity="${strength}"/>`;
}

function vignetteDef(w, h) {
  return `<radialGradient id="vignette" cx="50%" cy="46%" r="72%">
    <stop offset="55%" stop-color="#3a2f24" stop-opacity="0"/>
    <stop offset="100%" stop-color="#3a2f24" stop-opacity=".5"/>
  </radialGradient>`;
}

function scatter(seed, w, h, count, color, size = 3) {
  const r = rand(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    out += `<circle cx="${r() * w}" cy="${r() * h}" r="${size * (0.4 + r())}" fill="${color}" opacity="${0.12 + r() * 0.35}"/>`;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Artwork compositions                                                */
/* ------------------------------------------------------------------ */

function heroArt(w = 1200, h = 1500) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${defs()}
    <defs>
      ${vignetteDef(w, h)}
      <linearGradient id="sky" x1="0" y1="0" x2=".4" y2="1">
        <stop offset="0" stop-color="#f0dfcd"/>
        <stop offset=".42" stop-color="#efdacb"/>
        <stop offset=".7" stop-color="#e3d0bd"/>
        <stop offset=".88" stop-color="#d3c7b4"/>
        <stop offset="1" stop-color="#bdbfa9"/>
      </linearGradient>
      <linearGradient id="archWash" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fbf2e5" stop-opacity=".7"/>
        <stop offset="1" stop-color="#e8dcc9" stop-opacity=".12"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#sky)"/>
    <circle cx="600" cy="500" r="330" fill="url(#warmGlow)" opacity=".9"/>
    <circle cx="600" cy="500" r="248" fill="#f9e5c4" opacity=".62"/>
    <circle cx="600" cy="500" r="248" fill="none" stroke="${palette.gold}" stroke-width="1.5" opacity=".7"/>
    <circle cx="600" cy="500" r="286" fill="none" stroke="${palette.goldSoft}" stroke-width="1" opacity=".3"/>

    <!-- distant arches -->
    <g opacity=".38" fill="none" stroke="${palette.gold}" stroke-width="1.2">
      <path d="${arch(150, 420, 300, 900)}"/>
      <path d="${arch(750, 460, 260, 860)}"/>
      <path d="${arch(300, 640, 600, 700)}"/>
    </g>

    <!-- hanging floral canopy -->
    <g>
      ${sprig({ p0: [40, -10], p1: [180, 220], p2: [420, 170], p3: [560, 390], leaves: 12, size: 54, leafFill: "#fdf8ee", leafStroke: palette.sage, stroke: palette.sage, width: 1.6, opacity: 0.6 })}
      ${sprig({ p0: [1160, -20], p1: [1010, 200], p2: [800, 150], p3: [680, 360], leaves: 12, size: 50, leafFill: "#fdf8ee", leafStroke: palette.sage, stroke: palette.sage, width: 1.6, flip: -1, opacity: 0.6 })}
      ${jasmineStem(300, 80, 360, 50, 6, 1.15)}
      ${jasmineStem(430, 40, 300, 38, 5, 0.9)}
      ${jasmineStem(900, 60, 380, 44, 6, 1.05)}
      ${jasmineStem(1010, 120, 260, 30, 4, 0.8)}
      ${flower(170, 260, 72, "#f6e6e0")}
      ${flower(1070, 300, 88, "#f3e3d8")}
      ${flower(960, 170, 44, "#f8ece3")}
      ${flower(250, 430, 40, "#f8ece3")}
    </g>

    <!-- bottom garden -->
    <g>
      ${sprig({ p0: [70, 1510], p1: [180, 1280], p2: [60, 1170], p3: [230, 960], leaves: 13, size: 60, leafFill: "#eef0e4", leafStroke: palette.sage, stroke: palette.sage, width: 2, opacity: 0.75 })}
      ${sprig({ p0: [1140, 1520], p1: [1020, 1300], p2: [1160, 1150], p3: [980, 930], leaves: 13, size: 62, leafFill: "#f2eee2", leafStroke: palette.sage, stroke: palette.sage, width: 2, flip: -1, opacity: 0.75 })}
      ${sprig({ p0: [310, 1500], p1: [360, 1360], p2: [300, 1280], p3: [400, 1170], leaves: 8, size: 40, leafFill: "#fbf4e8", leafStroke: palette.gold, opacity: 0.7 })}
      ${sprig({ p0: [870, 1510], p1: [830, 1370], p2: [900, 1290], p3: [800, 1180], leaves: 8, size: 38, leafFill: "#fbf4e8", leafStroke: palette.gold, flip: -1, opacity: 0.7 })}
      ${flower(170, 1180, 80, "#f7e7df")}
      ${flower(1030, 1140, 92, "#f6e5db")}
      ${flower(380, 1260, 44, "#f9ede4")}
      ${flower(820, 1290, 50, "#f9ede4")}
      ${jasmineStem(520, 1060, 330, 34, 5, 0.9)}
      ${jasmineStem(700, 1120, 290, 30, 4, 0.8)}
    </g>

    <g opacity=".7">
      <path d="M 600 1050 C 540 1140, 560 1230, 600 1300 C 640 1230, 660 1140, 600 1050 Z" fill="none" stroke="${palette.gold}" stroke-width="1.4"/>
      <circle cx="600" cy="1050" r="5" fill="${palette.gold}"/>
    </g>

    <rect y="1100" width="${w}" height="400" fill="#b9a98f" opacity=".18"/>
    ${scatter(41, w, h, 55, palette.gold, 3)}
    ${scatter(7, w, h, 30, "#ffffff", 4)}
    ${grain(w, h, 0.2)}
    ${vignette(w, h, 0.5)}
  </svg>`;
}

function jasmineArt(w = 1200, h = 1500) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${defs()}
    <defs>
      ${vignetteDef(w, h)}
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f7e9e2"/>
        <stop offset=".55" stop-color="#f0ddd5"/>
        <stop offset="1" stop-color="#e8d3c9"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    <circle cx="600" cy="620" r="430" fill="url(#warmGlow)" opacity=".6"/>
    <g opacity=".5" fill="none" stroke="${palette.gold}" stroke-width="1.2">
      <circle cx="600" cy="620" r="390"/>
      <circle cx="600" cy="620" r="366"/>
    </g>
    ${jasmineStem(170, 180, 800, 70, 8, 1.5)}
    ${jasmineStem(340, 90, 900, 90, 9, 1.7)}
    ${jasmineStem(620, 40, 760, 80, 8, 1.4)}
    ${jasmineStem(860, 130, 840, 64, 8, 1.5)}
    ${jasmineStem(1030, 220, 720, 55, 7, 1.3)}
    ${sprig({ p0: [60, 1480], p1: [200, 1300], p2: [360, 1380], p3: [560, 1170], leaves: 13, size: 66, leafFill: "#f7f2e6", leafStroke: palette.sage, stroke: palette.sage, width: 2, opacity: 0.75 })}
    ${sprig({ p0: [1140, 1480], p1: [1000, 1280], p2: [860, 1390], p3: [660, 1160], leaves: 13, size: 62, leafFill: "#f7f2e6", leafStroke: palette.sage, stroke: palette.sage, width: 2, flip: -1, opacity: 0.75 })}
    ${flower(240, 1090, 120, "#fbece4")}
    ${flower(950, 1170, 145, "#f9e7dd")}
    ${flower(640, 1320, 74, "#fbece4")}
    ${flower(820, 980, 52, "#fbece4")}
    ${scatter(12, w, h, 45, palette.gold, 3)}
    ${grain(w, h, 0.15)}
    ${vignette(w, h, 0.35)}
  </svg>`;
}

function mandapArt(w = 1500, h = 1100) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${defs()}
    <defs>
      ${vignetteDef(w, h)}
      <linearGradient id="bg" x1="0" y1="0" x2=".6" y2="1">
        <stop offset="0" stop-color="#f2efe4"/>
        <stop offset=".55" stop-color="#e7e8db"/>
        <stop offset="1" stop-color="#d9dfd0"/>
      </linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#dfd8c6" stop-opacity=".2"/>
        <stop offset="1" stop-color="#c9bea7" stop-opacity=".75"/>
      </linearGradient>
      <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#ffdf9e" stop-opacity=".95"/>
        <stop offset=".5" stop-color="#f2c273" stop-opacity=".28"/>
        <stop offset="1" stop-color="#f2c273" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    <rect y="760" width="${w}" height="340" fill="url(#floor)"/>

    <!-- colonnade -->
    <g fill="none" stroke="${palette.goldSoft}" stroke-width="2" opacity=".75">
      <path d="${arch(120, 230, 300, 650)}"/>
      <path d="${arch(520, 150, 460, 700)}"/>
      <path d="${arch(1080, 250, 300, 630)}"/>
      <path d="M 120 880 L 1420 880"/>
      <path d="M 120 898 L 1420 898" opacity=".6"/>
      <path d="M 190 230 L 190 880 M 350 230 L 350 880 M 590 150 L 590 850 M 910 150 L 910 850 M 1150 250 L 1150 880 M 1310 250 L 1310 880" opacity=".5"/>
    </g>

    <!-- drapes -->
    <g fill="#fbf7ee" opacity=".5">
      <path d="M 520 160 C 600 340, 470 470, 560 700 L 520 700 Z"/>
      <path d="M 980 160 C 900 350, 1030 480, 940 700 L 980 700 Z"/>
    </g>

    <!-- hanging florals -->
    ${jasmineStem(420, 60, 360, 42, 6, 1.15)}
    ${jasmineStem(760, 30, 300, 36, 5, 1)}
    ${jasmineStem(1080, 80, 320, 40, 5, 1.1)}
    ${flower(200, 360, 70, "#f6e5dd")}
    ${flower(1290, 420, 80, "#f6e5dd")}
    ${sprig({ p0: [40, 780], p1: [180, 600], p2: [330, 670], p3: [470, 480], leaves: 12, size: 52, leafFill: "#f2f3e7", leafStroke: palette.sage, stroke: palette.sage, width: 1.8, opacity: 0.8 })}
    ${sprig({ p0: [1460, 800], p1: [1320, 600], p2: [1180, 680], p3: [1050, 470], leaves: 12, size: 52, leafFill: "#f2f3e7", leafStroke: palette.sage, stroke: palette.sage, width: 1.8, flip: -1, opacity: 0.8 })}

    <!-- lamps -->
    ${[300, 750, 1200].map((x, i) => `
      <g transform="translate(${x} 780)">
        <circle cy="-28" r="80" fill="url(#lampGlow)"/>
        <path d="M -36 0 Q 0 26 36 0 Q 30 42 0 48 Q -30 42 -36 0 Z" fill="${palette.goldSoft}" stroke="${palette.goldDeep}" stroke-width="1.5"/>
        <path d="M -20 0 Q 0 12 20 0" fill="none" stroke="${palette.goldDeep}" stroke-width="1"/>
        <path d="M 0 0 C -12 -18, -3 -34, 0 -46 C 10 -30, 12 -14, 0 0 Z" fill="#f3b95e"/>
        <circle cy="-46" r="4" fill="#fff1c4"/>
        <path d="M -22 -8 L 22 -8" stroke="${palette.goldDeep}" stroke-width="2"/>
        ${i === 1 ? `<path d="M -8 30 L 8 30 M 0 30 L 0 44" stroke="${palette.goldDeep}" stroke-width="1.5"/>` : ""}
      </g>`).join("")}

    ${scatter(22, w, 760, 40, palette.blush, 5)}
    ${grain(w, h, 0.14)}
    ${vignette(w, h, 0.3)}
  </svg>`;
}

function blessingArt(w = 1500, h = 1100) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${defs()}
    <defs>
      ${vignetteDef(w, h)}
      <linearGradient id="bg" x1="0" y1="0" x2=".4" y2="1">
        <stop offset="0" stop-color="#f8f0e1"/>
        <stop offset=".5" stop-color="#f1e3d0"/>
        <stop offset="1" stop-color="#e4d2ba"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#fff3c9" stop-opacity="1"/>
        <stop offset=".35" stop-color="#f6cd84" stop-opacity=".45"/>
        <stop offset="1" stop-color="#f6cd84" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    <circle cx="750" cy="470" r="340" fill="url(#glow)" opacity=".9"/>
    <g opacity=".5" fill="none" stroke="${palette.gold}" stroke-width="1.2">
      <circle cx="750" cy="520" r="360"/>
      <circle cx="750" cy="520" r="334"/>
    </g>

    <!-- lotus petals behind the lamp -->
    <g opacity=".65">
      ${Array.from({ length: 13 }, (_, i) => {
        const a = -90 + (i - 6) * 13;
        return `<path d="M 750 700 C 690 610, 700 520, 750 470 C 800 520, 810 610, 750 700 Z" transform="rotate(${a} 750 700)" fill="#f3d8cb" fill-opacity=".35" stroke="${palette.goldSoft}" stroke-width="1.2"/>`;
      }).join("")}
    </g>

    <!-- brass lamp -->
    <g transform="translate(750 600)">
      <ellipse cx="0" cy="138" rx="220" ry="36" fill="#b98c4e" opacity=".18"/>
      <path d="M -150 0 Q 0 90 150 0 Q 130 150 0 168 Q -130 150 -150 0 Z" fill="${palette.goldSoft}" stroke="${palette.goldDeep}" stroke-width="2"/>
      <path d="M -150 0 Q 0 26 150 0" fill="none" stroke="${palette.goldDeep}" stroke-width="2"/>
      <path d="M -112 24 Q 0 110 112 24" fill="none" stroke="#fff4dc" stroke-width="2" opacity=".55"/>
      <ellipse cx="0" cy="-14" rx="120" ry="22" fill="${palette.gold}" opacity=".45"/>
      <path d="M 0 -18 C -44 -74, -10 -136, 0 -178 C 34 -126, 48 -74, 0 -18 Z" fill="#f7c66f"/>
      <path d="M 0 -34 C -22 -74, -4 -112, 0 -140 C 18 -104, 26 -70, 0 -34 Z" fill="#fff1bf"/>
      <circle cx="0" cy="-58" r="8" fill="#fffbe6" opacity=".9"/>
    </g>

    <!-- florals -->
    ${sprig({ p0: [20, 1080], p1: [190, 880], p2: [340, 960], p3: [500, 760], leaves: 13, size: 64, leafFill: "#faf4e6", leafStroke: palette.sage, stroke: palette.sage, width: 2, opacity: 0.8 })}
    ${sprig({ p0: [1480, 1080], p1: [1310, 870], p2: [1160, 970], p3: [1000, 760], leaves: 13, size: 64, leafFill: "#faf4e6", leafStroke: palette.sage, stroke: palette.sage, width: 2, flip: -1, opacity: 0.8 })}
    ${flower(270, 770, 110, "#f8e4d8")}
    ${flower(1240, 810, 124, "#f5dfd2")}
    ${jasmineStem(430, 810, 280, 30, 4, 0.9)}
    ${jasmineStem(1030, 840, 260, 28, 4, 0.9)}
    ${scatter(33, w, h, 60, palette.gold, 3)}
    ${grain(w, h, 0.15)}
    ${vignette(w, h, 0.34)}
  </svg>`;
}

function courtyardArt(w = 1200, h = 1500) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${defs()}
    <defs>
      ${vignetteDef(w, h)}
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#eef0e4"/>
        <stop offset=".55" stop-color="#e3e4d6"/>
        <stop offset="1" stop-color="#d6d5c2"/>
      </linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#cfc6ad" stop-opacity=".15"/>
        <stop offset="1" stop-color="#bcae92" stop-opacity=".7"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    <circle cx="600" cy="430" r="230" fill="url(#warmGlow)" opacity=".55"/>
    <rect y="1050" width="${w}" height="450" fill="url(#floor)"/>

    <!-- receding arches -->
    <g fill="none" stroke="${palette.goldSoft}" stroke-width="2.2" opacity=".8">
      <path d="${arch(80, 240, 1040, 840)}"/>
      <path d="${arch(170, 330, 860, 760)}"/>
      <path d="${arch(260, 420, 680, 680)}"/>
      <path d="${arch(350, 510, 500, 600)}" opacity=".8"/>
      <path d="M 0 1080 L 1200 1080"/>
      <path d="M 0 1120 L 1200 1120" opacity=".5"/>
      <path d="M 330 1100 L 380 1490 M 870 1100 L 820 1490" opacity=".35"/>
    </g>

    <!-- hanging vines inside arches -->
    ${jasmineStem(220, 440, 330, 40, 5, 1)}
    ${jasmineStem(980, 400, 360, 46, 6, 1.1)}
    ${sprig({ p0: [90, 1040], p1: [170, 840], p2: [90, 740], p3: [210, 520], leaves: 14, size: 62, leafFill: "#f3f4e8", leafStroke: palette.sage, stroke: palette.sage, width: 2, opacity: 0.8 })}
    ${sprig({ p0: [1110, 1050], p1: [1030, 850], p2: [1120, 730], p3: [990, 540], leaves: 14, size: 62, leafFill: "#f3f4e8", leafStroke: palette.sage, stroke: palette.sage, width: 2, flip: -1, opacity: 0.8 })}

    <!-- potted palms -->
    ${[240, 960].map((x, i) => `
      <g transform="translate(${x} 1080) scale(${i ? -1 : 1} 1)">
        <path d="M -40 0 L 40 0 L 30 90 L -30 90 Z" fill="${palette.blush}" fill-opacity=".5" stroke="${palette.gold}" stroke-width="1.5"/>
        <path d="M -44 0 L 44 0" stroke="${palette.gold}" stroke-width="2"/>
        ${[-55, -25, 0, 28, 55].map((a, j) => `<path d="M 0 0 C ${-90 + j * 12} -120, ${-60 + a * 2} -240, ${a * 2.4} -330" fill="none" stroke="${palette.sage}" stroke-width="2.4" opacity=".8"/>`).join("")}
      </g>`).join("")}

    ${flower(600, 1260, 130, "#f4e1d5")}
    ${flower(430, 1340, 70, "#f6e6dc")}
    ${flower(760, 1340, 78, "#f6e6dc")}
    ${scatter(52, w, h, 45, palette.gold, 3)}
    ${grain(w, h, 0.15)}
    ${vignette(w, h, 0.32)}
  </svg>`;
}

function starsArt(w = 1200, h = 1200) {
  const r = rand(99);
  const stars = Array.from({ length: 90 }, () => {
    const x = r() * w;
    const y = r() * h;
    const s = 0.8 + r() * 2.6;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(1)}" fill="#f3e2bd" opacity="${(0.3 + r() * 0.65).toFixed(2)}"/>`;
  }).join("");

  const constellations = [
    [
      [210, 300],
      [330, 250],
      [420, 360],
      [560, 330],
      [620, 460],
    ],
    [
      [760, 820],
      [850, 760],
      [940, 840],
      [1010, 760],
    ],
    [
      [300, 880],
      [380, 930],
      [330, 1010],
      [420, 1060],
    ],
  ]
    .map(
      (points) =>
        `<g>${points
          .map(([x, y], i) => `${i ? `<line x1="${points[i - 1][0]}" y1="${points[i - 1][1]}" x2="${x}" y2="${y}" stroke="${palette.goldSoft}" stroke-width="1" opacity=".55"/>` : ""}<circle cx="${x}" cy="${y}" r="4" fill="#f8e8c5"/>`)
          .join("")}</g>`,
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${defs()}
    <defs>
      ${vignetteDef(w, h)}
      <radialGradient id="bg" cx="50%" cy="42%" r="75%">
        <stop offset="0" stop-color="#6b7c6a"/>
        <stop offset=".5" stop-color="#566757"/>
        <stop offset="1" stop-color="#3f4e42"/>
      </radialGradient>
      <radialGradient id="moon" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#fff6dd" stop-opacity=".9"/>
        <stop offset="1" stop-color="#fff6dd" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    <circle cx="600" cy="500" r="420" fill="url(#moon)" opacity=".22"/>
    <circle cx="600" cy="500" r="250" fill="none" stroke="${palette.goldSoft}" stroke-width="1" opacity=".5"/>
    <circle cx="600" cy="500" r="226" fill="none" stroke="${palette.goldSoft}" stroke-width="1" opacity=".3"/>
    ${stars}
    ${constellations}
    ${Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return `<line x1="${600 + Math.cos(a) * 128}" y1="${500 + Math.sin(a) * 128}" x2="${600 + Math.cos(a) * 163}" y2="${500 + Math.sin(a) * 163}" stroke="${palette.goldSoft}" stroke-width="1" opacity=".4"/>`;
    }).join("")}
    <circle cx="600" cy="500" r="7" fill="${palette.goldSoft}"/>
    <g opacity=".9">
      ${flower(180, 1080, 96, "#c9b8a0", "#c9ae7c")}
      ${flower(1040, 200, 76, "#c9b8a0", "#c9ae7c")}
      ${sprig({ p0: [20, 1220], p1: [180, 1040], p2: [320, 1120], p3: [470, 950], leaves: 12, size: 52, leafFill: "#7d8c75", leafStroke: palette.goldSoft, stroke: palette.goldSoft, width: 1.6, opacity: 0.8 })}
      ${sprig({ p0: [1180, 1220], p1: [1020, 1030], p2: [880, 1120], p3: [730, 950], leaves: 12, size: 52, leafFill: "#7d8c75", leafStroke: palette.goldSoft, stroke: palette.goldSoft, width: 1.6, flip: -1, opacity: 0.8 })}
    </g>
    ${grain(w, h, 0.12)}
    ${vignette(w, h, 0.42)}
  </svg>`;
}

function foreverArt(w = 1500, h = 1100) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${defs()}
    <defs>
      ${vignetteDef(w, h)}
      <linearGradient id="bg" x1="0" y1="0" x2=".3" y2="1">
        <stop offset="0" stop-color="#f8edda"/>
        <stop offset=".45" stop-color="#f3dfcb"/>
        <stop offset=".75" stop-color="#ecd3bd"/>
        <stop offset="1" stop-color="#dfc9b4"/>
      </linearGradient>
      <radialGradient id="sun" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#fff2cb" stop-opacity=".95"/>
        <stop offset=".55" stop-color="#f8d99a" stop-opacity=".35"/>
        <stop offset="1" stop-color="#f8d99a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    <circle cx="750" cy="470" r="360" fill="url(#sun)"/>
    <circle cx="750" cy="470" r="205" fill="#fbe7c8" opacity=".55"/>
    <g fill="none" stroke="${palette.goldDeep}" stroke-width="3" opacity=".85">
      <circle cx="680" cy="470" r="140"/>
      <circle cx="820" cy="470" r="140"/>
    </g>
    <g fill="none" stroke="#fff5dd" stroke-width="1" opacity=".55">
      <circle cx="680" cy="470" r="132"/>
      <circle cx="820" cy="470" r="132"/>
    </g>
    ${sprig({ p0: [30, 1120], p1: [200, 890], p2: [350, 970], p3: [510, 760], leaves: 13, size: 64, leafFill: "#f8f2e2", leafStroke: palette.sage, stroke: palette.sage, width: 2, opacity: 0.8 })}
    ${sprig({ p0: [1470, 1120], p1: [1300, 880], p2: [1150, 980], p3: [990, 760], leaves: 13, size: 64, leafFill: "#f8f2e2", leafStroke: palette.sage, stroke: palette.sage, width: 2, flip: -1, opacity: 0.8 })}
    ${flower(260, 790, 112, "#f9e6da")}
    ${flower(1230, 820, 122, "#f7e2d5")}
    ${jasmineStem(420, 820, 260, 28, 4, 0.9)}
    ${jasmineStem(1040, 840, 260, 26, 4, 0.9)}
    ${scatter(71, w, h, 70, palette.goldSoft, 3)}
    ${grain(w, h, 0.15)}
    ${vignette(w, h, 0.3)}
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* Write files                                                        */
/* ------------------------------------------------------------------ */

const tasks = [
  ["hero.webp", heroArt(), 1200, 1500],
  ["gallery/gallery-01-jasmine.webp", jasmineArt(), 1200, 1500],
  ["gallery/gallery-02-mandap.webp", mandapArt(), 1500, 1100],
  ["gallery/gallery-03-blessing.webp", blessingArt(), 1500, 1100],
  ["gallery/gallery-04-courtyard.webp", courtyardArt(), 1200, 1500],
  ["gallery/gallery-05-stars.webp", starsArt(), 1200, 1200],
  ["gallery/gallery-06-forever.webp", foreverArt(), 1500, 1100],
];

await mkdir(GALLERY, { recursive: true });

for (const [file, svg, w, h] of tasks) {
  const target = path.join(OUT, file);
  await sharp(Buffer.from(svg))
    .resize(w, h, { fit: "cover" })
    .webp({ quality: 84, effort: 6 })
    .toFile(target);
  console.log(`✓ ${file}`);
}

// A round monogram favicon and Apple touch icon, generated from the same palette.
const monogramSvg = (size = 512, fullBleed = true) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${palette.cream}"/>
      <stop offset="1" stop-color="${palette.champagne}"/>
    </linearGradient>
  </defs>
  ${fullBleed ? `<rect width="512" height="512" fill="url(#bg)"/>` : ""}
  <rect x="34" y="34" width="444" height="444" rx="${fullBleed ? 96 : 250}" fill="none" stroke="${palette.gold}" stroke-width="4" opacity=".75"/>
  <path d="M 170 380 L 170 240 A 86 86 0 0 1 342 240 L 342 380" fill="none" stroke="${palette.sage}" stroke-width="6"/>
  <circle cx="256" cy="240" r="7" fill="${palette.gold}"/>
  <text x="256" y="330" text-anchor="middle" font-family="Georgia, serif" font-size="82" fill="${palette.ink}" letter-spacing="-3">A &amp; M</text>
  <path d="M 206 352 Q 256 372 306 352" fill="none" stroke="${palette.goldSoft}" stroke-width="2"/>
</svg>`;

const PUBLIC = path.resolve("public");
await writeFile(path.join(PUBLIC, "favicon.svg"), monogramSvg(512, true));
await sharp(Buffer.from(monogramSvg(180, true))).png().toFile(path.join(PUBLIC, "apple-touch-icon.png"));
console.log("✓ favicon.svg + apple-touch-icon.png");

// A visible-on-cream version for the OG layout / print QR card.
await sharp(Buffer.from(monogramSvg(512, false))).png().toFile(path.join(OUT, "monogram.png"));
console.log("✓ monogram.png");
