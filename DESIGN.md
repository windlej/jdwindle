# DESIGN

## Direction

A working 19" cabinet in a dark NOC, dressed with the craft of a 2000–2005
high-end Flash portfolio. The nav is hardware, the content sits inside monitor
bezels and blade faceplates, and the page has one authored power-on motion. It
is specific to a network engineer who runs a Proxmox lab, not a skin applied to
a blog.

The scene: a dim room, one cool key light from above, a small warm practical
from the fiber, and status LEDs doing the only saturated talking.

## Direction contract

**THESIS** The site is a rack you can operate, not a blog with a rack theme.
The category default (a left sidebar of links and floating cards) is refused:
every nav item is a sled with a faceplate, a code, a height, and a deco, and
every content surface is inset into a bezel.

**OWN-WORLD** Deep charcoal/navy metal (`#05070b`–`#2a3645`), cyan and electric
blue LEDs, restrained amber warnings, orange fiber, green link state. Brushed
metal via fine repeating gradients, grain via `noise.png`, perforated vents,
mounting holes, cable ties, rail labels. Type: IBM Plex Mono for the machine,
Exo 2 for display, IBM Plex Sans for reading, Share Tech Mono for telemetry.

**STORY** The visitor reads the cabinet, sees the lab schematic and the current
quorum, picks a sled, and lands in a dark reading screen with terminal-native
code. The page should feel maintained by someone who labels both ends of a
cable.

**FIRST VIEWPORT** Left: brand plate, cabinet cap, a 13U cabinet of eight nav
sleds plus three lab modules, PDU base. Right: console strip, then a wide monitor module with
the name, the one-line position, two physical keys, a spec strip, and an inline
schematic of three Proxmox nodes behind `vmbr1`. The schematic is the proof;
the copy is short enough to leave with one viewport.

**FORM** Brief-pinned world (rack + early-2000s interface). No seed roll was
used; the brief fixes the material, palette, type, and motion register.

**FINISH** Reviewed at 1440, 768, and 390; Lighthouse accessibility, best
practices, and SEO at 100 on home and article; no scripts, no inline styles,
no third-party requests. Print is the only light surface.

## Color

| Token | Value | Use |
| --- | --- | --- |
| `--void` | `#05070b` | room, deepest recess |
| `--ground` | `#080b10` | page |
| `--metal-1/2/3` | `#11171f` / `#171f29` / `#202a36` | bezels, faceplates |
| `--edge` / `--edge-hi` | `#2b3746` / `#4b5f78` | seams, top bevels |
| `--ink` / `--muted` | `#dce5f2` / `#a2b1c4` | body / secondary |
| `--cyan` | `#5ad6ff` | active unit, links, focus, live signal |
| `--green` | `#74e6a4` | link/OK LEDs |
| `--amber` | `#ffb968` | in-progress, warnings |
| `--orange` | `#ff8a52` | fiber only |
| `--screen` | `#04070a` | monitor glass |

Saturation is controlled: cyan and green are small emitters, amber is a warning,
orange is cable. Large fields stay metal and near-black. No neon floods, no
gradient text, no glassmorphism.

## Type

- **Display:** Exo 2 600. Page titles, hero name, panel titles, h1/h2 in prose.
  Max size 4.55rem in the hero; prose h1 2.9rem; never below 1rem.
- **UI / labels:** IBM Plex Mono 500/600. Nav names, faceplate codes, status
  strips, tags, keys. Uppercase with 0.05–0.14em tracking.
- **Body:** IBM Plex Sans 400. 17px/1.7 desktop, 65–70ch measure, `text-wrap:
  pretty`.
- **Micro:** Share Tech Mono. Dates, LCD, serials, rail labels, footer.
  Meaningful micro labels stay at 9px or above; only aria-hidden decorative
  etch (rail text, 1U/2U tags) goes to 8px. Contrast stays above 4.5:1.

The pairing is deliberate: Plex Mono is the machine's voice, Exo 2 is the
product face, Plex Sans is the human explanation.

## Layout

- Shell max 1560px. Desktop: `314px` cabinet + gap + deck. The cabinet is
  sticky and fits a 900px laptop (13U at 52px + caps).
- Mobile below 960px: the cabinet becomes a sticky 1U control strip: logo,
  name, quorum LED, and a native `<details>` "RACK" drawer with the same
  sled codes and 1U/2U heights. No JavaScript.
- Content is one column of modules. The home uses a hero, a full-width Writing
  log, then a two-up Projects / Lab row. Lists are full-width log rows; reading
  pages cap at 70ch inside the screen.
- Panels are bezels, not cards: 7px metal frame, four screws, an inset screen,
  a brand strip, and a status foot. No nested cards.

## Components

- **Cabinet:** cap with serial/vents/power LED; 24px fiber gutter with three
  strands and animated packets; 15px mounting rails with holes and a vertical
  `19 in / 13U` etch; PDU base.
- **Sled:** `u1` (52px) or `u2` (104px). Grid: LED strip, code chip, name (and
  desc on 2U), height/grip, deco. Active state slides out 6px with a cyan edge
  light. Hover slides 4px, brightens the face, speeds the deco LEDs, and runs a
  single sheen.
- **Decos:** 24-port switch, 4/8 drive bays, 12-port patch panel, 6 activity
  LEDs, vent tray, SFP with orange boot, 2 RJ45 jacks. All CSS, all aria-hidden.
- **Monitor module:** bezel + screen + head + foot. Head holds a unit id, a
  display title, and optional tool link. Foot holds channel/status/serial.
- **Log row:** date, optional label chip, title, arrow. Full row is the link.
- **Terminal code:** render hook wraps Chroma in `.code-shell` with a `.code-bar`
  showing the language and three tiny LEDs. Code stays on the dark glass.
- **Patch panel:** contact rows as ETH0/ETH1/ETH2 ports with a link LED.
- **Physical key:** 44px min height, metal gradient, top highlight, 1px bottom
  seat, cyan edge on hover. Primary key is teal-tinted.

## Motion

- **Rack-in:** the nav sleds and lab modules slide in from -18px with a 55ms
  stagger.
- **Power-on:** hero bezel fades/scales in; a single cyan scan band sweeps the
  hero glass once.
- **LEDs:** 4–7s opacity breathing; hover changes activity LEDs to a faster
  blink. No box-shadow animation loops.
- **Fiber:** three dashed packets travel the gutter with `stroke-dashoffset`.
- **Hover:** 4px physical slide + sheen; active sled sits 6px out.
- **Page transitions:** CSS view transitions slide 10–14px with a slight scale.
- **CRT:** fixed 2px scanline layer at low opacity, one slow refresh sweep,
  toggleable via a hidden checkbox in the console. Off by default in CSS
  fallback if `:has()` is unavailable.
- All of it is removed under `prefers-reduced-motion: reduce`.

## Accessibility

- Text/background pairs checked for WCAG 2.2 AA; secondary text stays at or
  above 4.5:1.
- 2px cyan focus outline with 3px offset, plus a dark outer ring for metal.
- Skip link, landmarks (`Primary`, `Primary compact`, `Lab status`), real
  headings, `aria-current="page"`, aria-hidden decoration.
- The scan toggle is a real checkbox with a label; the mobile menu is native
  `<details>/<summary>`.
- Forced colors: decoration hidden, borders and text preserved.
- Print: rack/chrome hidden, article set in black on white.

## Do not

- No light “paper” article surface; the only light surface is print.
- No neon cyberpunk floods, grid-floor perspective, or vaporwave palettes.
- No generic card grid, icon tiles, big-number hero stats, or gradient text.
- No fabricated lab status; read `data/lab.yaml`.
- No JavaScript, inline styles, hosted fonts, or third-party requests.
- No third font in the display role; Exo 2 is the face, Orbitron is not needed.
