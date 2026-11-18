# jeremiah windle

Hugo site for jdwindle.com. The navigation is a server rack: each section is a
rack unit, and the lab nodes and LCD are driven by `data/lab.yaml`.

```
hugo server -D         # local preview
hugo --gc --minify     # build to public/
```

Cloudflare Pages builds with `hugo --gc --minify`, publishes `public`, and pins
`HUGO_VERSION=0.147.7`.

## Data

- `data/nav.yaml` — rack labels, URLs, unit heights, decorations.
- `data/lab.yaml` — `as_of`, quorum, HA/Ceph/shared-storage flags, node status.
  The build fails if `as_of` is missing and warns after 90 days.
- `data/certs.yaml` — cert roadmap.

## Content

Blog posts can carry an optional `label`:

`FIELD NOTE`, `BUILD LOG`, `DEEP DIVE`, `RECOVERY`, `KNOWN ISSUE`

If a post has no label, the label column is omitted. Unknown labels fail the
build.

Certs live in `data/certs.yaml`. Resume PDF lives in `static/downloads/resume.pdf`.
