// Seeded generator for the wall-cable art. Run once: node mock/gen-cables.mjs
// Output is committed; nothing runs at page load.
import { writeFileSync } from "node:fs";

// mulberry32: small deterministic PRNG
function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = rng(20031119);
const W = 1600;
const H = 1240;
const COLORS = ["#ff5a1f", "#1f3bff", "#7f2a2a", "#2f3c40", "#3ddc84"];
const MARGIN = 236; // cables live outside the 1040px rack plus a little air

const paths = [];
const cables = [];

function cable(startX, endX, startY, endY, sag) {
  const c1x = startX + (endX - startX) * 0.25;
  const c2x = startX + (endX - startX) * 0.75;
  return `M${startX} ${startY} C${c1x} ${startY + sag} ${c2x} ${endY - sag} ${endX} ${endY}`;
}

// left channel: vertical runs that bow out and return
for (let i = 0; i < 7; i++) {
  const x = 26 + i * 26 + rand() * 8;
  const top = 90 + rand() * 220;
  const bottom = H - 120 - rand() * 220;
  const bow = 18 + rand() * 22;
  const x2 = x + (rand() < 0.5 ? -bow : bow);
  const d = `M${x} ${top} C${x + bow} ${top + 120} ${x2 + bow} ${bottom - 160} ${x2} ${bottom}`;
  paths.push(d);
  cables.push({ x, y: top, x2, y2: bottom });
}

// right channel
for (let i = 0; i < 7; i++) {
  const x = W - 26 - i * 26 - rand() * 8;
  const top = 120 + rand() * 240;
  const bottom = H - 140 - rand() * 200;
  const bow = 16 + rand() * 24;
  const x2 = x + (rand() < 0.5 ? -bow : bow);
  const d = `M${x} ${top} C${x - bow} ${top + 130} ${x2 - bow} ${bottom - 150} ${x2} ${bottom}`;
  paths.push(d);
  cables.push({ x, y: top, x2, y2: bottom });
}

// a few short cross-runs at the very top and bottom, outside the rack
for (let i = 0; i < 4; i++) {
  const y = 26 + i * 12;
  const x1 = 18 + rand() * 120;
  const x2 = 18 + rand() * 120;
  const d = `M${x1} ${y} C${x1 + 70} ${y + 40} ${x2 + 70} ${y + 40} ${x2} ${y + 96}`;
  paths.push(d);
  cables.push({ x: x1, y, x2, y2: y + 96 });
}

let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="presentation" focusable="false" class="wall-cables">\n`;
out += `  <g fill="none" stroke-linecap="round">\n`;
paths.forEach((d, i) => {
  const color = COLORS[i % COLORS.length];
  const opacity = color === "#2f3c40" ? 0.16 : 0.28;
  const width = color === "#ff5a1f" ? 2.4 : 1.6;
  out += `    <path d="${d}" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${width}"/>\n`;
});
out += `  </g>\n`;
cables.forEach((c) => {
  out += `  <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="2.2" fill="#ff5a1f" fill-opacity=".55"/>\n`;
  out += `  <circle cx="${c.x2.toFixed(1)}" cy="${c.y2.toFixed(1)}" r="2.2" fill="#1f3bff" fill-opacity=".45"/>\n`;
});
out += `</svg>\n`;

writeFileSync(new URL("img/wall-cables.svg", import.meta.url), out);
console.log(`wrote ${paths.length} cables, ${out.length} bytes`);
