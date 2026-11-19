# jdwindle.com

Personal site for Jeremiah Windle. Hugo 0.147.7 static site on Cloudflare
Pages. The primary navigation is a 19" server cabinet: each section is a rack
sled, the lab nodes and LCD are driven by `data/lab.yaml`, and the reading
surfaces are dark monitor bezels rather than light paper. See `DESIGN.md` for
the visual system and `PRODUCT.md` for the site's constraints and audience.

## Status

- `main` still has the previous light design.
- `redesign/rack` has the rack + NOC redesign: cabinet navigation, dark
  monitor-bezel content, self-hosted type, and CSS-only motion. It builds
  cleanly with Hugo 0.147.7, but it is not merged into `main`. Commit and push
  the working tree before opening the PR.
- Cloudflare Pages builds branch previews automatically. Open a PR from
  `redesign/rack` when the design is ready.
- The site is currently empty in `lab-guides/` and `projects/` because every
  item in those sections is a draft.

## Requirements

Hugo **0.147.7** extended. Cloudflare pins `HUGO_VERSION=0.147.7`; use the same
version locally when checking URL parity or template behavior. A newer Homebrew
Hugo is fine for casual previews, but it is not the deploy version.

```sh
hugo server           # published content only
hugo server -D        # include drafts
hugo --gc --minify    # production build to public/
```

Cloudflare Pages settings:

- Build command: `hugo --gc --minify`
- Output directory: `public`
- Environment: `HUGO_VERSION=0.147.7`

## Structure

```
content/                 blog, lab guides, projects, cert roadmap, resume, contact
data/nav.yaml            rack units and decorations
data/lab.yaml            lab status shown in the rack
data/certs.yaml          cert roadmap rows
layouts/baseof.html      shared document shell, cabinet + deck
layouts/home.html        hero console, WRITING, PROJECTS, THE LAB
layouts/404.html         Destination host unreachable.
layouts/_partials/       head, header (mobile rack), console, footer, rack,
                         rack-deco, cables, lab-schematic, feed-row, logo
layouts/_markup/         code-block render hook (adds the terminal bar)
layouts/_shortcodes/     callout
layouts/_default/        taxonomy lists and generic singles
layouts/<section>/       section and single overrides
assets/css/              tokens, fonts, base, rack, ui, prose, Chroma
static/fonts/            self-hosted WOFF2 subsets
static/img/noise.png     fine grain for metal and screens
static/                  favicons, orb, headers, robots, resume PDF, images
```

## Data

### `data/nav.yaml`

Each rack unit has:

```yaml
- label: home        # visible link text
  url: /
  u: 1               # rack units: 1 or 2
  deco: switch24     # decoration kind
  code: SYS          # faceplate code, short enough for the 1U channel
  desc: topology     # optional second line, shown on 2U units only
  external: false    # optional, for GitHub
```

Decoration kinds: `switch24`, `bays4`, `patch12`, `leds6`, `bays8`, `tray`,
`sfp`, `jacks2`. Unknown units or decorations fail the build. Keep `code` to
three characters and `desc` to roughly 24 characters so the faceplate does not
truncate at the 288px rack width.

### `data/lab.yaml`

```yaml
as_of: "2026-11-17"
quorate: true
ha: false
ceph: false
shared_storage: false
nodes:
  - name: pve1
    status: unknown
  - name: pve2
    status: unknown
  - name: pve3
    status: unknown
```

`as_of` is required; the build fails without it and warns after 90 days. Node
`status` is `online`, `offline`, or `unknown`. `unknown` deliberately shows a
neutral LED rather than guessing which nodes are up.

### `data/certs.yaml`

Cert rows use `id`, `name`, `status`, `date`, and `why`. The page currently
shows status, name, and date; `why` is not rendered under the text budget.

## Content

### Labels

Blog posts can carry an optional label:

`FIELD NOTE`, `BUILD LOG`, `DEEP DIVE`, `RECOVERY`, `KNOWN ISSUE`

If a post has no label, the label column is omitted. Unknown labels fail the
build. Existing posts do not have labels yet.

### List labels

- Blog: the post `label`.
- Lab guides: the first value in `difficulties`.
- Projects: no label; date and title only.
- Cert roadmap: `status`, name, date.

### Projects

The home page uses the optional `short` field for the project sled name. If it
is missing, the full title is used.

### Lab guides

`topology_alt` is optional for a topology image. ASCII diagrams need
`role="region" tabindex="0"` and an `aria-label`; the two draft guides already
have that. Code fences get `role="region"` and a label from the render hook.

## Design and security constraints

- No JavaScript. `script-src 'none'` in `static/_headers`; all motion is CSS.
- No inline styles. The CSP uses `style-src 'self'`; Chroma is configured with
  classes (`noClasses = false`). Inline SVG presentation attributes are fine.
- No third-party requests, analytics, or trackers. Fonts are self-hosted
  WOFF2 subsets under `static/fonts/`, so `font-src 'self'` is enough.
- 52px rack units (50px below 1180px, 44px on short desktop viewports), 2px
  focus outlines with a 3px offset, skip link, reduced-motion support,
  forced-colors and increased-contrast handling.
- Reading surfaces use a 70ch measure, underline prose links, and keep the dark
  screen; print is the only light surface.
- The CRT scanline layer is on by default and can be switched off with the
  checkbox in the console bar. It is a fixed overlay at low opacity and is
  removed under reduced motion / forced colors.
- All lab status output comes from `data/lab.yaml`; no hard-coded node
  state. Cert counts come from `data/certs.yaml`.
- URLs that must keep working: `/lab-guides/`, `/cert-roadmap/`, `/blog/` and
  every post slug, `/projects/`, `/resume/`, `/contact/`,
  `/downloads/resume.pdf`, the taxonomy pages, RSS feeds, and the sitemap.

Before calling a build done, build clean (a running `hugo server` injects a
livereload script into `public/`):

```sh
rm -rf public
hugo --gc --minify
```

Check that the build has no warnings, that the URL list still matches the
previous deploy (plus `/404.html`), and that the built HTML has no `<script`,
`style=`, or third-party request attributes.

### Fonts

The page loads four families, all self-hosted and subset to Latin plus common
punctuation (about 95 KB total):

| Role | Family | Files |
| --- | --- | --- |
| UI, nav, labels | IBM Plex Mono | `plexmono4/5/6.woff2` |
| Display, headings | Exo 2 (500–700) | `exo2.woff2` |
| Body | IBM Plex Sans (400–600) | `plexsans.woff2` |
| Micro status | Share Tech Mono | `sharetech.woff2` |

If you add glyphs outside the subset (for example non-Latin text), re-subset
with `pyftsubset` or the fallback stack will take over. Keep the preloads in
`layouts/_partials/head.html` in sync with the files.

## Open items

- Fill in real lab node statuses and the current `as_of` date.
- Confirm the label mapping for existing posts.
- Decide whether to redact private lab IPs in five published posts.
- Replace `static/downloads/resume.pdf`; the HTML resume has been corrected but
  the PDF may still contain the old lab claims.
- Turn off Cloudflare Web Analytics and Email Address Obfuscation, then verify
  that an unknown URL returns a real 404. The live site currently returns 200
  with the home page for unknown paths.
- Decide whether to publish any draft lab guides or projects.
- Decide whether the cert-roadmap `why` prose should return.
- Decide whether the Monroe Street Bridge image should be displayed anywhere.
