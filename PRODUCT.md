# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Network leads, sysadmins, peers, and recruiters use the site to understand
Jeremiah's experience and inspect real network and lab work. Practitioners also
use the writing as a reference for problems involving networking, automation,
and home-lab infrastructure.

## Product Purpose

The site is Jeremiah Windle's professional portfolio and technical notebook.
It helps hiring evaluators assess his hands-on experience and gives other
practitioners dated build notes and incident writeups they can learn from.
Success means visitors can quickly identify his background and lab, reach the
writing, and find his resume or contact information; individual posts should
remain useful for careful reading and copying code.

## Positioning

The site documents work Jeremiah has actually done, including the failures and
troubleshooting behind it. Its value comes from first-hand network operations
and lab notes rather than unsupported expertise claims or generic advice.

## Operating Context

Visitors may arrive while evaluating Jeremiah for a role or while looking for
practical notes about network and lab problems. The site is built with Hugo
and deployed to Cloudflare Pages. Published writing is organized by date.
Lab status is maintained by hand in `data/lab.yaml`.

## Capabilities and Constraints

- Hugo 0.147.7 extended; production builds use `hugo --gc --minify` on
  Cloudflare Pages.
- The site includes Writing, Lab, About, and Contact destinations. Existing
  published URLs, feeds, sitemap, contact route, and downloadable resume must
  remain available; aliases and redirects are documented in `README.md`.
- JavaScript is progressive enhancement and same-origin only. No inline
  scripts or styles, third-party requests, analytics, trackers, or hosted font
  CSS. Fonts are self-hosted WOFF2 subsets.
- The site must remain fast, keyboard accessible, and readable at 390px.
- Lab state is hand-maintained. Unknown values remain unknown; do not invent
  node roles, capabilities, or metrics.
- Lab guides and project material that is still in draft must not be presented
  as completed work.

## Brand Commitments

Use a factual, first-person voice that explains work without marketing claims.
The site is identified as jdwindle / Jeremiah Windle.

## Evidence on Hand

- Work history and education are documented in `content/about/_index.md`.
- Published network and lab writing is in `content/blog/`.
- Lab status is held in `data/lab.yaml`; certification information is held in
  `data/certs.yaml`.
- A downloadable resume is available at `static/downloads/resume.pdf`.
- Do not invent customers, certifications, performance metrics, or lab
  capabilities. Draft content is not evidence of completed projects.

## Product Principles

- Ground claims in documented work and verifiable project facts.
- Distinguish completed work, drafts, and unknown lab state.
- Make technical notes useful to readers solving related problems.
- Keep professional evaluation and practical reference use equally well served.
