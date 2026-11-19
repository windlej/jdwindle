// One-time font fetch for the mock. Committed woff2 files are what the pages use.
const UA = { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36" };
const specs = [
  ["Silkscreen", 400, "silkscreen-400.woff2"],
  ["Silkscreen", 700, "silkscreen-700.woff2"],
  ["Spectral", 300, "spectral-300.woff2"],
  ["Spectral", 700, "spectral-700.woff2"],
  ["Spectral", 800, "spectral-800.woff2"],
  ["Spectral SC", 400, "spectral-sc-400.woff2"],
  ["Spectral SC", 600, "spectral-sc-600.woff2"],
];

import { writeFile } from "node:fs/promises";

for (const [family, weight, name] of specs) {
  const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&display=swap`;
  const css = await (await fetch(cssUrl, { headers: UA })).text();
  const latin = css.split("/* latin */")[1] || css;
  const match = latin.match(/src:\s*url\((https:[^)]+)\)/);
  if (!match) {
    console.error("no url for", family, weight);
    process.exitCode = 1;
    continue;
  }
  const bytes = Buffer.from(await (await fetch(match[1], { headers: UA })).arrayBuffer());
  await writeFile(new URL(name, import.meta.url), bytes);
  console.log(name, bytes.length);
}
