# jdwindle.com

Personal site for Jeremiah Windle. Hugo 0.147.7 static site on Cloudflare
Pages. The primary navigation is a server rack: each section is a rack unit,
and the lab nodes and LCD are driven by `data/lab.yaml`.

## Status

- `main` still has the previous light design.
- `redesign/rack` has the rack redesign. It is pushed and builds cleanly, but
  it is not merged into `main`.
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
layouts/baseof.html      shared document shell
layouts/home.html        rack + WRITING + PROJECTS
layouts/404.html         Destination host unreachable.
layouts/_partials/       head, header, skip-link, rack, rack-deco, cables, feed-row
layouts/_markup/         code-block render hook
layouts/_shortcodes/     callout
layouts/_default/        taxonomy lists and generic singles
layouts/<section>/       section and single overrides
assets/css/              tokens, components, Chroma classes
static/                  favicons, orb, headers, robots, resume PDF, images
```

## Data

### `data/nav.yaml`

Each rack unit has:

```yaml
- label: home        # link text
  url: /
  u: 1               # rack units: 1 or 2
  deco: switch24     # decoration kind
  external: false    # optional, for GitHub
```

Decoration kinds: `switch24`, `bays4`, `patch12`, `leds6`, `bays8`, `tray`,
`sfp`, `jacks2`. Unknown units or decorations fail the build.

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

- No JavaScript. `script-src 'none'` in `static/_headers`.
- No inline styles. The CSP uses `style-src 'self'`; Chroma is configured with
  classes (`noClasses = false`).
- No third-party requests, web fonts, analytics, or trackers.
- 48px rack units, 3px focus outlines, skip link, reduced-motion support,
  forced-colors and increased-contrast handling.
- Reading sheets use a 70ch measure and underline prose links.
- All status output comes from `data/lab.yaml`; no hard-coded status.
- URLs that must keep working: `/lab-guides/`, `/cert-roadmap/`, `/blog/` and
  every post slug, `/projects/`, `/resume/`, `/contact/`,
  `/downloads/resume.pdf`, the taxonomy pages, RSS feeds, and the sitemap.

Before calling a build done:

```sh
hugo --gc --minify
```

Check that the build has no warnings, that the URL list still matches the
previous deploy (plus `/404.html`), and that the built HTML has no `<script`,
`style=`, or third-party request attributes.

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
