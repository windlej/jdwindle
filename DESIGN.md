# DESIGN

## Direction

A bright institutional room holds one 19-inch rack. The page is its own
hardware: an engine strip, four destination units, dated log, terminals, rails,
and cables. It borrows the density and small-screen craft of early experimental
websites without recreating their illustrations or layouts.

The home page is the rack. Inner pages keep the engine strip and reduce the rack
to a narrow vertical spine. Writing stays on a calm faceplate; terminals are for
live lab output, errors, and code. The machine uses short pixel-cap labels. The
person uses small serif captions. Neither voice explains the interface.

## Color and materials

| Token | Value | Use |
|---|---|---|
| `--wall` | `#dfe2dc` | institutional room, with static 3% grain |
| `--plate` | `#fbf8e8` | faceplates and reading surfaces |
| `--plate-edge` | `#b8b49f` | hairline plastic edge |
| `--slot` | `#ece8d4` | empty recessed units |
| `--slate` | `#2f3c40` | engine strip and structural bars |
| `--sage` | `#868f8a` | rules, tracks, hatches; never text |
| `--rail` | `#c4c8c1` | brushed aluminum rails |
| `--ink` | `#14181b` | primary type |
| `--ink-2` | `#4a5258` | secondary type |
| `--ink-3` | `#565e63` | tertiary type; clears AA on wall and plate |
| `--orange` | `#ff5a1f` | patch cable and active hardware |
| `--focus-orange` | `#d9410c` | accessible focus ring |
| `--cobalt` | `#1f3bff` | links and blue terminal |
| `--acid` | `#d8f23a` | inverse selection and cursor, with ink text |
| `--maroon` | `#7f2a2a` | dated prefixes and unit numbers |
| `--tty-bg` | `#1f3bff` | blue live terminal |
| `--ph-bg` | `#effbe8` | pale-phosphor code terminal |

Plastic depth comes from hairline borders and inset bevels, not drop shadows.
The wall bloom appears on home only; cables are a committed deterministic SVG
behind the rack and never cross the reading column. The home faceplate depicts
the three Lenovo ThinkCentre M70q Proxmox nodes as compact mono line art labeled
`pve1`, `pve2`, and `pve3`. A real rack photo may replace the drawing when one is
available.

## Typography

- IBM Plex Sans, 17.5px / 1.65: prose and titles.
- IBM Plex Mono: terminal output, code, and inline code.
- Silkscreen, 8px for machine labels and 9px for inner-spine navigation; 16px
  for unit numbers, caps only.
- Spectral SC, 12.5px: numbered captions and section subtitles.
- Spectral 300/700/800: engine lockup and cropped `jd` letters only.

All five families are self-hosted Latin WOFF2 subsets. No hosted font requests.
Body text stays on a flat faceplate at a 68ch maximum measure; no serif display
headlines.

## Composition

- Engine strip is the only global header. It shows the site lockup, live date,
  sound state, and the hover/focus readout. The sound control is silent state,
  not an audio player.
- Home units are real navigation links in a real `<nav>`: Writing, Lab, About,
  Contact. Each has a two-digit number, pixel icon, and one short caption.
- Inner pages have a keyboard-accessible spine with the current unit marked.
- Writing groups posts by month with native `<details>`, `::.YYYY.MM.DD` entries,
  a build-time calendar table, and a labeled jump select. A visible link list
  remains available without JavaScript.
- Lab status is rendered only from `data/lab.yaml`. Current node states remain
  `unknown`; no roles or gauges are invented.
- Prose is stationary on the reading surface. Code is inside pale-phosphor
  terminal bezels. Lab state, the schematic, and 404 copy use the blue terminal.
- No footer, breadcrumb, tag cloud, reading-time line, author box, share row, or
  dark-mode toggle.

## Motion

`static/js/motion.js` and `assets/css/motion.css` are progressive enhancement.
The script is vanilla JS, about 5.2 KB gzipped, and every effect has an
independent body `data-*` flag. Effects are restrained: one short lights-on,
terminal power-on and factual line reveal, 40ms rack stagger, drawer hover,
handled selections, data-driven gauges, and bounded cable/packet loops.
Routine view, cable, hover, and selection transitions are brief and eased;
terminal power-on, line reveal, LEDs, and hardware cues keep their stepped
character. The view transition has no animated fallback. There are no audio
files.

All loops pause when the page is hidden or their element is offscreen. Reduced
motion disables every animation while retaining control state changes. With
JavaScript disabled, content remains in its finished state. Nothing animates
within article prose or code blocks.

## Accessibility and security

- Light color scheme only; tested foreground/background pairs meet WCAG AA.
- 2px orange focus ring with 2px offset; actual links, buttons, native details,
  labeled select, captioned calendar table, and named SVGs.
- The CSS is external and fingerprinted. The one external JS file is same-origin.
- CSP permits only same-origin scripts/styles and data-image textures; there are
  no third-party requests or inline style/script attributes.
- At 390px, the cropped-name panel shares a row with the compact three-node
  drawing, bringing all four destination units into the first screen.
- 390px layout stacks the rack, keeps terminal bezels, scrolls the calendar
  inside its own container, and reduces the breakout cable to a short stub.
- Print output is white with prose and bordered monospace code.
