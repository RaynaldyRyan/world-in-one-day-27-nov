// The World in One Day - Friday 27 November 2026
// Hand-drawn vector news poster. Node stdlib only, no network.
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const W = 1024;
const H = 1024;
const buf = new Uint8Array(W * H * 3);

type RGB = [number, number, number];
const C = {
  paper: [246, 241, 230] as RGB,
  ink: [24, 26, 34] as RGB,
  red: [196, 38, 44] as RGB,
  navy: [18, 38, 74] as RGB,
  blue: [38, 92, 168] as RGB,
  sky: [150, 196, 232] as RGB,
  teal: [16, 128, 122] as RGB,
  green: [52, 140, 66] as RGB,
  gold: [222, 158, 32] as RGB,
  orange: [232, 116, 36] as RGB,
  purple: [104, 62, 150] as RGB,
  pink: [216, 92, 140] as RGB,
  grey: [110, 112, 120] as RGB,
  light: [255, 253, 247] as RGB,
  sand: [232, 214, 176] as RGB,
  brown: [120, 82, 48] as RGB,
};

function px(x: number, y: number, c: RGB): void {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c);
}
function frame(x: number, y: number, w: number, h: number, c: RGB, t = 2): void {
  rect(x, y, w, t, c); rect(x, y + h - t, w, t, c);
  rect(x, y, t, h, c); rect(x + w - t, y, t, h, c);
}
function line(x0: number, y0: number, x1: number, y1: number, c: RGB, t = 2): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let s = 0; s <= steps; s++) {
    const x = x0 + ((x1 - x0) * s) / steps;
    const y = y0 + ((y1 - y0) * s) / steps;
    for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) px(x + a, y + b, c);
  }
}
function disc(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = cy - r; y <= cy + r; y++)
    for (let x = cx - r; x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) px(x, y, c);
}
function ring(cx: number, cy: number, r: number, c: RGB, t = 2): void {
  for (let y = cy - r - t; y <= cy + r + t; y++)
    for (let x = cx - r - t; x <= cx + r + t; x++) {
      const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
      if (d <= r && d >= r - t) px(x, y, c);
    }
}
function poly(pts: [number, number][], c: RGB): void {
  let minY = 1e9, maxY = -1e9;
  for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
  for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
        xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
  }
}
function tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
  poly([[x0, y0], [x1, y1], [x2, y2]], c);
}

// ---- 5x7 bitmap font (hand-drawn glyphs, rows top to bottom) ----
const GLYPH: Record<string, string[]> = {
  " ": ["00000","00000","00000","00000","00000","00000","00000"],
  A: ["01110","10001","10001","11111","10001","10001","10001"],
  B: ["11110","10001","10001","11110","10001","10001","11110"],
  C: ["01110","10001","10000","10000","10000","10001","01110"],
  D: ["11100","10010","10001","10001","10001","10010","11100"],
  E: ["11111","10000","10000","11110","10000","10000","11111"],
  F: ["11111","10000","10000","11110","10000","10000","10000"],
  G: ["01110","10001","10000","10111","10001","10001","01111"],
  H: ["10001","10001","10001","11111","10001","10001","10001"],
  I: ["01110","00100","00100","00100","00100","00100","01110"],
  J: ["00111","00010","00010","00010","00010","10010","01100"],
  K: ["10001","10010","10100","11000","10100","10010","10001"],
  L: ["10000","10000","10000","10000","10000","10000","11111"],
  M: ["10001","11011","10101","10101","10001","10001","10001"],
  N: ["10001","11001","10101","10011","10001","10001","10001"],
  O: ["01110","10001","10001","10001","10001","10001","01110"],
  P: ["11110","10001","10001","11110","10000","10000","10000"],
  Q: ["01110","10001","10001","10001","10101","10010","01101"],
  R: ["11110","10001","10001","11110","10100","10010","10001"],
  S: ["01111","10000","10000","01110","00001","00001","11110"],
  T: ["11111","00100","00100","00100","00100","00100","00100"],
  U: ["10001","10001","10001","10001","10001","10001","01110"],
  V: ["10001","10001","10001","10001","10001","01010","00100"],
  W: ["10001","10001","10001","10101","10101","10101","01010"],
  X: ["10001","01010","00100","00100","00100","01010","10001"],
  Y: ["10001","01010","00100","00100","00100","00100","00100"],
  Z: ["11111","00001","00010","00100","01000","10000","11111"],
  "0": ["01110","10001","10011","10101","11001","10001","01110"],
  "1": ["00100","01100","00100","00100","00100","00100","01110"],
  "2": ["01110","10001","00001","00110","01000","10000","11111"],
  "3": ["11111","00010","00100","00010","00001","10001","01110"],
  "4": ["00010","00110","01010","10010","11111","00010","00010"],
  "5": ["11111","10000","11110","00001","00001","10001","01110"],
  "6": ["00110","01000","10000","11110","10001","10001","01110"],
  "7": ["11111","00001","00010","00100","01000","01000","01000"],
  "8": ["01110","10001","10001","01110","10001","10001","01110"],
  "9": ["01110","10001","10001","01111","00001","00010","01100"],
  ".": ["00000","00000","00000","00000","00000","01100","01100"],
  ",": ["00000","00000","00000","00000","01100","00100","01000"],
  ":": ["00000","01100","01100","00000","01100","01100","00000"],
  "'": ["00100","00100","01000","00000","00000","00000","00000"],
  "-": ["00000","00000","00000","01110","00000","00000","00000"],
  "/": ["00001","00010","00010","00100","01000","01000","10000"],
  "(": ["00010","00100","01000","01000","01000","00100","00010"],
  ")": ["01000","00100","00010","00010","00010","00100","01000"],
  "%": ["11001","11010","00010","00100","01000","01011","10011"],
  "+": ["00000","00100","00100","01110","00100","00100","00000"],
  "=": ["00000","00000","11111","00000","11111","00000","00000"],
  "!": ["00100","00100","00100","00100","00100","00000","00100"],
  "?": ["01110","10001","00001","00110","00100","00000","00100"],
  "&": ["01100","10010","10100","01000","10101","10010","01101"],
  "*": ["00000","10101","01110","11111","01110","10101","00000"],
  ">": ["01000","00100","00010","00001","00010","00100","01000"],
  "<": ["00010","00100","01000","10000","01000","00100","00010"],
};
function textW(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}
function text(x: number, y: number, s: string, scale: number, c: RGB): void {
  let cx = x;
  for (const ch of s.toUpperCase()) {
    const g = GLYPH[ch] || GLYPH["?"];
    for (let r = 0; r < 7; r++)
      for (let col = 0; col < 5; col++)
        if (g[r][col] === "1") rect(cx + col * scale, y + r * scale, scale, scale, c);
    cx += 6 * scale;
  }
}
function textC(cx: number, y: number, s: string, scale: number, c: RGB): void {
  text(Math.round(cx - textW(s, scale) / 2), y, s, scale, c);
}
function wrap(s: string, maxChars: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length <= maxChars) cur = (cur + " " + w).trim();
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function block(x: number, y: number, s: string, scale: number, maxChars: number, c: RGB, lh: number): number {
  const lines = wrap(s, maxChars);
  lines.forEach((ln, i) => text(x, y + i * lh, ln, scale, c));
  return y + lines.length * lh;
}

// ---- vector scenes (drawn inside a box) ----
function sceneBallot(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, C.sky);
  rect(x, y + h - 26, w, 26, C.green);
  const bx = x + w / 2 - 44, by = y + h - 54;
  rect(bx, by, 88, 44, C.navy);
  rect(bx - 6, by - 8, 100, 10, C.ink);
  rect(bx + 24, by - 4, 40, 5, C.ink);
  const pxp = bx + 24, pyp = by - 44;
  rect(pxp, pyp, 40, 42, C.light);
  frame(pxp, pyp, 40, 42, C.ink, 2);
  line(pxp + 7, pyp + 22, pxp + 16, pyp + 31, C.red, 4);
  line(pxp + 16, pyp + 31, pxp + 33, pyp + 10, C.red, 4);
  disc(x + 40, y + 34, 16, C.gold);
}
function sceneShoppers(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, C.sand);
  rect(x, y + h - 22, w, 22, C.brown);
  for (let i = 0; i < 5; i++) {
    const pxp = x + 24 + i * ((w - 48) / 4);
    disc(pxp, y + h - 66, 9, C.ink);
    rect(pxp - 4, y + h - 57, 8, 30, [C.red, C.blue, C.teal, C.purple, C.orange][i]);
    rect(pxp + 6, y + h - 44, 14, 16, C.gold);
  }
  rect(x + w / 2 - 40, y + 12, 80, 26, C.red);
  textC(x + w / 2, y + 18, "-50%", 2, C.light);
}
function sceneInterview(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [214, 226, 240]);
  rect(x + 14, y + h - 20, w - 28, 8, C.brown);
  disc(x + w / 2 - 42, y + h - 62, 14, C.ink);
  rect(x + w / 2 - 57, y + h - 49, 30, 30, C.navy);
  disc(x + w / 2 + 46, y + h - 62, 14, C.brown);
  rect(x + w / 2 + 31, y + h - 49, 30, 30, C.purple);
  line(x + w / 2 - 6, y + h - 38, x + w / 2 + 12, y + h - 52, C.ink, 3);
  disc(x + w / 2 + 14, y + h - 54, 5, C.red);
  rect(x + 46, y + 10, 74, 22, C.red);
  text(x + 54, y + 14, "BBC", 2, C.light);
}
function sceneEU(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, C.navy);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    disc(x + w / 2 + Math.cos(a) * 30, y + h / 2 + Math.sin(a) * (h / 2 - 10), 4, C.gold);
  }
  rect(x + 14, y + h - 10, w - 28, 6, C.brown);
}
function sceneBalloon(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [188, 216, 240]);
  const r = Math.floor(h / 3), cyb = y + r + 4;
  disc(x + w / 2, cyb, r, C.pink);
  disc(x + w / 2 - 7, cyb - 3, 3, C.ink);
  disc(x + w / 2 + 7, cyb - 3, 3, C.ink);
  line(x + w / 2 - 10, cyb + r - 4, x + w / 2 - 6, y + h - 12, C.ink, 2);
  line(x + w / 2 + 10, cyb + r - 4, x + w / 2 + 6, y + h - 12, C.ink, 2);
  rect(x + w / 2 - 12, y + h - 12, 24, 10, C.brown);
  disc(x + 30, y + 18, 9, C.grey);
  disc(x + 46, y + 15, 7, C.grey);
  disc(x + w - 34, y + 16, 8, C.grey);
}
function scenePlane(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [206, 230, 248]);
  const cy = y + h / 2 + 4;
  poly([[x + 44, cy - 9], [x + w - 34, cy - 10], [x + w - 14, cy], [x + w - 34, cy + 10], [x + 44, cy + 9]], C.light);
  line(x + 44, cy - 9, x + w - 14, cy, C.ink, 2);
  line(x + 44, cy + 9, x + w - 14, cy, C.ink, 2);
  tri(x + 84, cy - 6, x + 104, cy - 26, x + 120, cy - 6, C.blue);
  tri(x + 48, cy - 6, x + 56, cy - 24, x + 68, cy - 6, C.red);
  for (let i = 0; i < 6; i++) disc(x + 96 + i * 18, cy - 1, 2, C.blue);
  rect(x + 14, y + h - 16, w - 28, 5, C.green);
}
function sceneCricket(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [168, 216, 160]);
  rect(x + w / 2 - 16, y + 6, 32, h - 12, C.sand);
  rect(x + w / 2 - 14, y + h - 24, 4, 14, C.gold);
  rect(x + w / 2 - 2, y + h - 24, 4, 14, C.gold);
  rect(x + w / 2 + 10, y + h - 24, 4, 14, C.gold);
  disc(x + w / 2 + 30, y + 16, 6, C.red);
  line(x + w / 2 - 32, y + h - 12, x + w / 2 - 16, y + h - 30, C.brown, 5);
}
function sceneF1(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [40, 42, 54]);
  rect(x, y + h - 24, w, 24, C.grey);
  const cy = y + h - 32;
  poly([[x + 14, cy + 12], [x + 40, cy], [x + w - 40, cy], [x + w - 12, cy + 12]], C.red);
  rect(x + w / 2 - 16, cy - 14, 32, 14, C.ink);
  disc(x + 34, cy + 16, 13, C.ink); disc(x + 34, cy + 16, 6, C.grey);
  disc(x + w - 34, cy + 16, 13, C.ink); disc(x + w - 34, cy + 16, 6, C.grey);
  rect(x + w - 22, cy - 18, 10, 18, C.ink);
}
function sceneRocket(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [16, 24, 52]);
  const cx = x + w / 2;
  poly([[cx, y + 3], [cx - 16, y + 22], [cx - 16, y + h - 18], [cx + 16, y + h - 18], [cx + 16, y + 22]], C.light);
  disc(cx, y + 20, 6, C.blue);
  tri(cx - 16, y + h - 26, cx - 28, y + h - 10, cx - 16, y + h - 10, C.red);
  tri(cx + 16, y + h - 26, cx + 28, y + h - 10, cx + 16, y + h - 10, C.red);
  tri(cx - 9, y + h - 18, cx + 9, y + h - 18, cx, y + h - 2, C.orange);
  disc(x + 26, y + 24, 2, C.light); disc(x + w - 30, y + 36, 2, C.light); disc(x + 40, y + 52, 2, C.light);
}
function sceneChart(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, C.light);
  line(x + 16, y + 10, x + 16, y + h - 16, C.ink, 2);
  line(x + 16, y + h - 16, x + w - 12, y + h - 16, C.ink, 2);
  const pts: [number, number][] = [[20, 34], [42, 24], [62, 30], [82, 16], [102, 22], [122, 8]];
  for (let i = 0; i + 1 < pts.length; i++)
    line(x + pts[i][0], y + pts[i][1], x + pts[i + 1][0], y + pts[i + 1][1], C.green, 3);
  textC(x + w / 2, y + h - 16, "1PM CLOSE", 2, C.navy);
}
function sceneChess(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, C.sand);
  const s = 11, ox = x + w / 2 - 22, oy = y + 2;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++)
    if ((r + c) % 2 === 0) rect(ox + c * s, oy + r * s, s, s, C.brown);
  frame(ox, oy, 44, 44, C.ink, 2);
  disc(ox + 16, oy + 16, 6, C.ink);
  disc(ox + 28, oy + 28, 6, C.light);
  ring(ox + 28, oy + 28, 6, C.ink, 2);
}
function sceneGolf(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [150, 208, 150]);
  line(x + w / 2, y + 16, x + w / 2, y + h - 18, C.light, 3);
  tri(x + w / 2, y + 16, x + w / 2 + 26, y + 24, x + w / 2, y + 32, C.red);
  disc(x + w / 2 - 26, y + h - 16, 5, C.light);
}
function sceneSat(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [16, 24, 52]);
  const cx = x + w / 2, cy = y + h / 2;
  rect(cx - 14, cy - 10, 28, 20, C.gold);
  rect(cx - 46, cy - 7, 28, 14, C.blue);
  rect(cx + 18, cy - 7, 28, 14, C.blue);
  line(cx, cy + 10, cx - 18, cy + 30, C.light, 2);
  line(cx, cy + 10, cx + 18, cy + 30, C.light, 2);
  disc(x + 24, y + 20, 2, C.light); disc(x + w - 26, y + 28, 2, C.light);
}

// ---- world map (stylized continents in box-normalized coords) ----
function drawMap(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [188, 216, 240]);
  const mx = (u: number) => x + u * w;
  const my = (v: number) => y + v * h;
  const land: [number, number][][] = [
    // North America
    [[0.03, 0.20], [0.06, 0.10], [0.12, 0.05], [0.20, 0.04], [0.26, 0.07], [0.30, 0.13], [0.28, 0.19], [0.29, 0.25], [0.26, 0.30], [0.25, 0.36], [0.22, 0.44], [0.19, 0.50], [0.16, 0.47], [0.14, 0.41], [0.11, 0.38], [0.08, 0.33], [0.05, 0.28], [0.03, 0.25]],
    // Greenland
    [[0.30, 0.06], [0.35, 0.04], [0.365, 0.11], [0.33, 0.16], [0.305, 0.12]],
    // South America
    [[0.20, 0.54], [0.26, 0.51], [0.30, 0.57], [0.315, 0.65], [0.29, 0.74], [0.27, 0.84], [0.25, 0.93], [0.23, 0.86], [0.215, 0.75], [0.19, 0.65], [0.18, 0.58]],
    // Europe
    [[0.455, 0.14], [0.48, 0.08], [0.52, 0.05], [0.56, 0.05], [0.58, 0.09], [0.57, 0.15], [0.545, 0.20], [0.515, 0.24], [0.49, 0.22], [0.47, 0.19], [0.46, 0.17]],
    // Britain
    [[0.452, 0.10], [0.462, 0.07], [0.472, 0.11], [0.462, 0.145]],
    // Africa
    [[0.46, 0.28], [0.52, 0.25], [0.565, 0.27], [0.595, 0.33], [0.59, 0.43], [0.565, 0.55], [0.535, 0.66], [0.515, 0.71], [0.495, 0.63], [0.475, 0.52], [0.455, 0.42], [0.445, 0.34]],
    // Asia (mainland)
    [[0.58, 0.07], [0.68, 0.03], [0.82, 0.03], [0.93, 0.06], [0.96, 0.12], [0.93, 0.18], [0.905, 0.24], [0.885, 0.29], [0.85, 0.30], [0.835, 0.34], [0.80, 0.32], [0.79, 0.27], [0.74, 0.25], [0.70, 0.27], [0.66, 0.25], [0.62, 0.21], [0.59, 0.15]],
    // India
    [[0.665, 0.26], [0.705, 0.26], [0.685, 0.40]],
    // Arabia
    [[0.595, 0.24], [0.64, 0.24], [0.635, 0.33], [0.60, 0.31]],
    // SE Asia
    [[0.775, 0.31], [0.805, 0.31], [0.795, 0.43], [0.78, 0.39]],
    // Japan
    [[0.878, 0.21], [0.895, 0.18], [0.89, 0.26], [0.872, 0.25]],
    // Indonesia
    [[0.775, 0.47], [0.835, 0.46], [0.86, 0.49], [0.80, 0.52], [0.775, 0.50]],
    // Australia
    [[0.82, 0.57], [0.875, 0.54], [0.915, 0.57], [0.92, 0.65], [0.885, 0.70], [0.835, 0.685], [0.815, 0.62]],
    // New Zealand (two islands)
    [[0.95, 0.71], [0.97, 0.69], [0.962, 0.76], [0.947, 0.77]],
    [[0.937, 0.78], [0.952, 0.77], [0.945, 0.84], [0.93, 0.825]],
  ];
  for (const shape of land) poly(shape.map(([u, v]) => [mx(u), my(v)] as [number, number]), [96, 150, 96]);
  const dots: [number, number, string][] = [
    [0.947, 0.71, "1"], [0.16, 0.30, "2"], [0.562, 0.16, "3"], [0.48, 0.125, "4"], [0.237, 0.285, "5"],
    [0.688, 0.32, "6"], [0.94, 0.81, "7"], [0.627, 0.285, "8"], [0.974, 0.695, "9"], [0.258, 0.235, "10"],
    [0.062, 0.27, "11"], [0.965, 0.76, "12"], [0.497, 0.185, "13"], [0.80, 0.23, "14"], [0.61, 0.33, "15"],
    [0.912, 0.655, "16"], [0.055, 0.19, "17"], [0.933, 0.758, "18"], [0.937, 0.845, "19"],
  ];
  for (const [u, v, n] of dots) {
    disc(mx(u), my(v), 7, C.red);
    textC(mx(u), my(v) - 4, n, 1, C.light);
  }
  text(x + w - 268, y + h - 16, "WHERE FRIDAY HAPPENED", 2, C.navy);
}

// ---- poster layout ----
function card(x: number, y: number, w: number, h: number, num: string, head: string, body: string, scene: (x: number, y: number, w: number, h: number) => void, accent: RGB, sceneH = 84): void {
  rect(x, y, w, h, C.light);
  frame(x, y, w, h, accent, 3);
  scene(x + 6, y + 6, w - 12, sceneH);
  disc(x + 20, y + 20, 13, C.red);
  textC(x + 20, y + 14, num, 2, C.light);
  const maxH = Math.floor((w - 16) / 12);
  let cy = block(x + 8, y + sceneH + 10, head, 2, maxH, C.ink, 19);
  block(x + 8, cy + 3, body, 2, maxH, C.grey, 17);
}

rect(0, 0, W, H, C.paper);
// masthead
rect(0, 0, W, 92, C.navy);
textC(W / 2, 10, "FRIDAY 27 NOVEMBER 2026", 5, C.light);
textC(W / 2, 52, "THE WORLD IN ONE DAY", 3, C.gold);
textC(W / 2, 76, "ONE DAY OF WORLD NEWS IN ONE IMAGE", 1, C.sky);
// UTC timeline band
rect(0, 96, W, 34, C.ink);
text(12, 108, "FRI UTC:", 2, C.gold);
const ticks: [string, string][] = [
  ["00:05", "ELECTRON"], ["11:00", "CRICKET"], ["13:00", "LONG MARCH"],
  ["13:30", "F1 FP1"], ["14:30", "WALL ST"], ["17:00", "F1 FP2"],
];
ticks.forEach(([t, s], i) => {
  const tx = 150 + i * 146;
  disc(tx + 4, 113, 4, C.red);
  text(tx + 14, 100, t, 1, C.light);
  text(tx + 14, 112, s, 1, C.sky);
});
// map
drawMap(8, 134, W - 16, 168);
// lead cards
card(8, 306, 336, 186, "1", "NZ FINAL COUNT: 65-65 DEADLOCK", "COALITION LOSES MAJORITY. OPPORTUNITY HOLDS THE KEY.", sceneBallot, C.red);
card(344, 306, 336, 186, "2", "BLACK FRIDAY: 126M SHOP", "182.7M ACROSS THE WEEKEND. BUSIEST DAY OF THE STRETCH.", sceneShoppers, C.orange);
card(680, 306, 336, 186, "3", "ZELENSKY: US FOCUS ON MIDEAST", "PATRIOT DELAYS COST LIVES. 70% FASTEST DRONES HIT.", sceneInterview, C.blue);
// medium cards
card(8, 496, 336, 132, "4", "EU SUMMIT ENDS FRIDAY", "45BN EUR UKRAINE LOAN SPLITS 27 LEADERS.", sceneEU, C.navy, 48);
card(344, 496, 336, 132, "5", "STORM EXITS, PARADE SAT", "MACY 100TH PARADE: SAT 28 NOV, 8:30AM ET.", sceneBalloon, C.pink, 48);
card(680, 496, 336, 132, "6", "MURMU BEGINS 6-DAY VISIT", "KERALA, MIZORAM, NAGALAND TO DEC 2.", scenePlane, C.teal, 48);
card(8, 632, 336, 132, "7", "NZ 77/1 AT LUNCH, 2ND TEST", "LATHAM 42*. BRAR DEBUT WICKET: CONWAY 31.", sceneCricket, C.green, 48);
card(344, 632, 336, 132, "8", "F1 QATAR FRIDAY PRACTICE", "FP1 + FP2 LUSAIL. 57-LAP RACE SUNDAY.", sceneF1, C.red, 48);
card(680, 632, 336, 132, "9", "ELECTRON LIFTS STRIX FRI", "MAHIA 00:05 UTC FRI. 101ST LAUNCH.", sceneRocket, C.purple, 48);
// briefs + mini scenes
rect(8, 768, W - 16, 124, C.light);
frame(8, 768, W - 16, 124, C.ink, 2);
text(16, 774, "FRIDAY BRIEFS", 2, C.red);
const briefs: [string, string][] = [
  ["10", "WALL ST REOPENS, 1PM CLOSE"], ["11", "ONLINE SPEND 12.9BN USD"],
  ["12", "CONSUMER NZ: HALF NO DEAL"], ["13", "CHESS RESTS AT 1.5-1.5"],
  ["14", "LONG MARCH 6A WINDOW FRI"], ["15", "PAK A V BAN A SEMI, DOHA"],
  ["16", "AUS PGA RD2: BARRON -8"], ["17", "PACIFIC NW STORM FRIDAY"],
  ["18", "OPPORTUNITY 7 SEATS KEY"], ["19", "NZ ENGLISH PLAN ON HOLD"],
];
briefs.forEach(([n, b], i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const nx = 30 + col * 360, ty = 793 + row * 19;
  disc(nx, ty + 7, 9, C.red);
  textC(nx, ty + 3, n, 1, C.light);
  text(nx + 16, ty, b, 2, C.ink);
});
sceneChart(716, 776, 140, 48);
sceneChess(864, 776, 140, 48);
sceneGolf(716, 836, 140, 50);
sceneSat(864, 836, 140, 50);
// stat strip
rect(0, 896, W, 30, C.red);
textC(W / 2, 904, "65-65 DEADLOCK  *  126M SHOPPERS  *  70% DRONES  *  77/1  *  45BN EUR", 2, C.light);
// date check strip
rect(0, 930, W, 94, [40, 40, 48]);
text(12, 936, "DATE CHECK: THURSDAY 26 NOV - NOT FRIDAY", 3, C.gold);
const dc = [
  "HAMAS WEIGHS RESPONSE, 10 KILLED", "KUWAIT DRONE KILLS 2 ITALIANS",
  "IBIZA TANKER: 7,000T, 1 DEAD", "UK NET MIGRATION 77,000 LOW",
  "DEPARDIEU TO STAND TRIAL", "GAME 3 DRAW AFTER 60 MOVES",
  "PMLA NEEDS JUDICIAL MEMBER", "MYANMAR REJECTS ICJ ORDERS",
  "EBOLA: 12,021 CASES, 5,904 DEAD", "NEPAL: 3,915 MISSING PROCESS",
  "STORM PEAK, PARADE DECISION", "HK: 1 YR SINCE TAI PO FIRE",
  "ASEAN+3 PAYMENTS GROUP", "FRANCE: NO CLEAR CANDIDATE",
  "HIV JAB SHIPMENTS BEGIN",
];
dc.forEach((s, i) => {
  const col = i % 5, row = Math.floor(i / 5);
  text(12 + col * 204, 968 + row * 14, s, 1, C.light);
});

// ---- PNG encode ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of data) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), Buffer.from(data)]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  raw.set(buf.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", new Uint8Array(0)),
]);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
console.log("wrote entry.png", png.length, "bytes");
