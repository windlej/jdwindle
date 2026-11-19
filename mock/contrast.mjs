// WCAG 2.2 contrast check for every text/background pair in the mock.
// Run: node mock/contrast.mjs
import { writeFileSync } from "node:fs";

const hex = (h) => {
  h = h.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
};
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (h) => {
  const [r, g, b] = hex(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

const C = {
  wall: "#dfe2dc",
  plate: "#fbf8e8",
  slot: "#ece8d4",
  slate: "#2f3c40",
  sage: "#868f8a",
  rail: "#c4c8c1",
  ink: "#14181b",
  ink2: "#4a5258",
  ink3: "#565e63",
  orange: "#ff5a1f",
  focusOrange: "#d9410c",
  cobalt: "#1f3bff",
  acid: "#d8f23a",
  maroon: "#7f2a2a",
  ttyBg: "#1f3bff",
  ttyText: "#ffffff",
  ttyDim: "#bfe9ff",
  ttyWarn: "#ffe08a",
  phBg: "#effbe8",
  phText: "#0d4a2a",
  phPrompt: "#c2410c",
  phRed: "#c0392b",
  phGreen: "#1a7f37",
  phBrown: "#8a6100",
  phBlue: "#1f3bff",
  phMagenta: "#a3238e",
  phCyan: "#0a7c86",
};

const pairs = [
  ["body", C.ink, C.plate, 17.5],
  ["body on wall", C.ink, C.wall, 17.5],
  ["secondary caption", C.ink2, C.plate, 12.5],
  ["secondary caption on wall", C.ink2, C.wall, 12.5],
  ["tertiary slot label", C.ink3, C.plate, 8],
  ["tertiary on slot", C.ink3, C.slot, 8],
  ["tertiary on wall", C.ink3, C.wall, 8],
  ["machine label", C.ink, C.plate, 8],
  ["machine label secondary", C.ink2, C.plate, 8],
  ["machine label tertiary", C.ink3, C.plate, 8],
  ["maroon entry prefix", C.maroon, C.plate, 12.5],
  ["maroon unit number", C.maroon, C.plate, 8],
  ["maroon on slot", C.maroon, C.slot, 8],
  ["cobalt link", C.cobalt, C.plate, 17.5],
  ["cobalt link on wall", C.cobalt, C.wall, 17.5],
  ["cobalt link small", C.cobalt, C.plate, 11],
  ["visited maroon", C.maroon, C.plate, 17.5],
  ["acid on ink", C.acid, C.ink, 12.5],
  ["ink on acid", C.ink, C.acid, 12.5],
  ["rail number", C.ink2, C.rail, 8],
  ["spine current", C.ink, C.plate, 7],
  ["tty text", C.ttyText, C.ttyBg, 13],
  ["tty dim", C.ttyDim, C.ttyBg, 13],
  ["tty warn", C.ttyWarn, C.ttyBg, 13],
  ["tty selected row", C.ink, C.acid, 13],
  ["ph code", C.phText, C.phBg, 12.5],
  ["ph prompt", C.phPrompt, C.phBg, 12.5],
  ["ph red", C.phRed, C.phBg, 12.5],
  ["ph green", C.phGreen, C.phBg, 12.5],
  ["ph brown", C.phBrown, C.phBg, 12.5],
  ["ph blue", C.phBlue, C.phBg, 12.5],
  ["ph magenta", C.phMagenta, C.phBg, 12.5],
  ["ph cyan", C.phCyan, C.phBg, 12.5],
  ["focus ring on plate (non-text)", C.focusOrange, C.plate, 0],
  ["focus ring on wall (non-text)", C.focusOrange, C.wall, 0],
  ["focus ring on slot (non-text)", C.focusOrange, C.slot, 0],
];

const rows = pairs.map(([name, fg, bg, px]) => {
  const r = ratio(fg, bg);
  const large = px >= 18.66;
  const need = px === 0 ? 3 : large ? 3 : 4.5;
  return { name, fg, bg, px, r: r.toFixed(2), need, pass: r >= need };
});

let md = `| Pair | Text | Background | px | Ratio | Needs | Result |\n|---|---|---|---:|---:|---:|---|\n`;
for (const x of rows) {
  md += `| ${x.name} | ${x.fg} | ${x.bg} | ${x.px || "graphic"} | ${x.r}:1 | ${x.need}:1 | ${x.pass ? "pass" : "FAIL"} |\n`;
}
const fails = rows.filter((x) => !x.pass);
console.log(md);
console.log(fails.length ? `FAILURES: ${fails.map((f) => f.name).join(", ")}` : "all pairs pass");
writeFileSync(new URL("contrast-table.md", import.meta.url), md);
