# PRODUCT

## What this is

The personal site of Jeremiah Windle: a network engineer and lab builder in
Spokane, Washington. It is a Hugo static site on Cloudflare Pages.

The site has two jobs:

1. Show a hiring manager or peer that Jeremiah does real network work: routing,
   switching, firewalls, identity, automation, and a lab he built and broke
   himself.
2. Be a useful notebook for people solving the same problems: a three-node
   Proxmox cluster, EVE-NG, Tailscale subnet routers, Netmiko, Ansible, and
   the failures that came with them.

## Audience and scene

A network lead, sysadmin, or recruiter opens the site at night, on a laptop, in
a dim room. They give it a few seconds before deciding whether to read. They
want to know: who is this, what have they actually built, and can they explain
it without marketing.

## Truth

- Network engineer, CCNA, Spokane Falls CC AAS in IT (2022).
- Four years at one MSP supporting 100+ orgs and 3,000+ endpoints, then
  healthcare IT at Tegria.
- Home lab: three Lenovo ThinkCentre M70q mini PCs running Proxmox VE (`pve1`,
  `pve2`, `pve3`), EVE-NG, containerlab, and Tailscale subnet routers.
- Published posts are build notes and incident writeups. Lab guides and
  projects are still drafts; do not claim they are finished.
- No invented metrics, customers, certifications, or lab capabilities.

## Success

Within the first viewport: the visitor knows this is a network engineer with a
real lab, sees a way into the writing, and can find the resume or contact in
one click. On a post: the page is comfortable to read for ten minutes, code
is copyable, and the dark environment never gets in the way.

## Constraints

- Hugo 0.147.7 extended; Cloudflare Pages build `hugo --gc --minify`.
- Progressive-enhancement JavaScript is allowed from the same origin
  (`script-src 'self'`); no inline scripts or styles.
- No third-party requests, analytics, trackers, or hosted font CSS.
- Self-hosted WOFF2 subsets only.
- Must keep the existing URLs listed in `README.md`.
- Must remain fast, keyboard accessible, and readable at 390px.
- Do not turn the site into a generic dark blog, a neon cyberpunk landing
  page, or vaporwave nostalgia. The personality comes from real racks, real
  cables, and real lab work.
