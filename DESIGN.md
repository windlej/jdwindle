# DESIGN

## Direction

A clean early-2000s personal tech site: one fixed-width cream page on a quiet
gray desktop, a masthead over a tabbed nav bar, a main column with a sidebar of
title-barred widgets, and a small footer. The flair comes from period structure
(tabs, widgets, a blog calendar, 80x15 badges, underlined blue links that turn
maroon when visited, pixel icons, a blue terminal), not from novelty fonts or
decoration. Every route uses the same shell, so the site reads as one thing.

## Shell

- **Masthead:** `jdwindle.com` wordmark in Plex Mono 600 and a one-line mono
  tagline. The slate tab bar below it carries ruler ticks along its bottom edge.
- **Tabs:** Home, Work, Writing, Lab, About, Contact (`data/nav.yaml`), each
  with a 16px pixel icon. The current tab is cream, merges into the page, and
  has a 3px orange cap. Icons hide below 600px so all six tabs fit at 390px.
- **Body:** a `main` column plus a 264px `aside` (`block "side"` in
  `baseof.html`). The sidebar stacks under the content below 880px.
- **Footer:** copyright, location, last-updated date, an RSS badge, and a
  back-to-top badge.

Sidebar contents by page:

| Page | Widgets |
|---|---|
| Home | Elsewhere, Calendar, Lab status |
| Writing archive | Calendar, Jump to a post |
| Post | On this page (Hugo TOC), Recent writing |
| Case study | Case studies (current bolded), Elsewhere |
| About | Elsewhere, Certifications (completed only) |
| Contact | Recent writing, Lab status |
| Everything else | Elsewhere, Recent writing |

## Typography

Two families, both self-hosted Latin WOFF2 subsets:

- **IBM Plex Sans** for reading: prose, headings, nav, lists.
- **IBM Plex Mono** for the machine voice: wordmark, dates, kickers, counts,
  uppercase labels (widget titles, table heads, fact names), and code.

One scale, defined in `tokens.css`; no other font sizes in the CSS:

| Token | Size | Use |
|---|---|---|
| `--fs-label` | 12px | mono caps labels, calendar, footer |
| `--fs-meta` | 13.5px | mono dates, kickers, code |
| `--fs-small` | 15px | lists, summaries, tables, tabs, sidebar |
| `--fs-body` | 17px | prose |
| `--fs-h3` | 18px | case titles, month names, prose h3 |
| `--fs-h2` | 22px | section headings, prose h2 |
| `--fs-h1` | 32px | page and article titles (27px on phones) |
| `--fs-mark` | 26px | wordmark |

Writing conventions:

- Headings use sentence case. Proper names keep their case.
- Dates are ISO (`2026-12-09`) in mono. Month headings read `December 2026`.
- The separator is a middle dot with spaces: ` · `.
- "More" links end with ` »`. Back links start with `« `.
- Prose stays at a 68ch measure.

## Color

| Token | Value | Use |
|---|---|---|
| `--wall` | `#dfe2dc` | desktop around the page, with static 3% grain |
| `--plate` | `#fbf8e8` | the page and widget bodies |
| `--slot` | `#ece8d4` | recessed fields: facts, inline code, footer |
| `--tab` | `#d9d5c1` | inactive tabs |
| `--slate` | `#2f3c40` | tab bar, widget title bars |
| `--ink` / `--ink-2` / `--ink-3` | `#14181b` / `#4a5258` / `#565e63` | text, all AA on plate |
| `--cobalt` | `#1f3bff` | links |
| `--maroon` | `#7f2a2a` | visited links |
| `--orange` | `#ff5a1f` | current-tab cap only; never text |
| `--acid` | `#d8f23a` | calendar hits, selection, terminal cursor |

Depth comes from 1px bevels and hairlines. The only offset shadow is the hard
2px one on sidebar widgets.

## Components

- **Case list:** mono employer · period, a bold linked title, and a summary,
  separated by rules. No cards.
- **Dated lists:** an 11ch mono date column plus a title, with dotted rules.
- **Writing archive:** native `<details>` per month with a beveled +/− box. The
  two newest months start open.
- **Calendar:** a real captioned table of the build month. Days with a post are
  acid links. There is no "today" mark, because a static build would go stale.
- **Code:** a pale-phosphor screen inside a thin bezel with a language bar.
- **Lab and 404:** the blue terminal. Lab state comes only from
  `data/lab.yaml`, and unknown values stay unknown.

## Motion

`static/js/motion.js` and `assets/css/motion.css` are progressive enhancement.
Live effects are the cross-document view transition on `.page__body` (the
masthead and tabs hold still) and the writing jump select. Terminal boot,
packets, and atmosphere remain available behind body `data-*` flags and are
off. Reduced motion disables all animation. With JavaScript disabled,
everything renders in its finished state.

## Accessibility and security

- Light color scheme only. Tested pairs meet WCAG AA.
- 2px orange focus ring (acid on the slate tab bar), a skip link, a real
  `<nav>` with `aria-current`, labeled sidebar sections, and a captioned
  calendar table.
- CSS is external and fingerprinted. The one JS file is same-origin. The CSP
  allows no inline scripts or styles and no third-party requests.
- At 390px the six tabs fit on one row, the sidebar stacks below the content,
  and dated lists stack the date above the title.
- Print output is plain white, with no tabs, sidebar, or footer.
