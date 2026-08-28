# personal-website — IT → Networking Portfolio

Light, late-90s / early-00s device-UI inspired Hugo site. Spirit: `jvscholz.com` minimal HTML + Cisco Cache Engine admin panel + faint OT/HMI touches (status dots, fieldset panels, mono labels). **Not** a SaaS landing page.

- **Fast:** ~6.5KB CSS + ~1.3KB JS (vanilla clock + lab filter). No frameworks, no trackers. McMaster-Carr fast.
- **Build:** `hugo --gc --minify` → `public/` (58 pages, ~17ms)
- **Deployed:** Cloudflare Pages from `main` (or `*.pages.dev` placeholder until custom domain)

## Dev

```bash
hugo server -D           # http://localhost:1313 — drafts on
hugo --gc --minify       # prod build → public/
```

Requires Hugo **extended** `v0.160.1` (matches `hugo version` locally — pin same in Cloudflare).

## Structure

```
content/
  _index.md              # home
  lab-guides/<slug>/index.md  # topics/tools/difficulties taxonomies + time
  blog/<slug>/index.md
  projects/<slug>/index.md
  cert-roadmap/_index.md # data: data/certs.yaml
  resume/_index.md       # on-page + ATS plaintext + downloads/resume.pdf
  contact/_index.md
data/certs.yaml
assets/{css/main.css, js/{clock,filter}.js}
static/{img/spokane-banner.svg, downloads/resume.pdf}
layouts/{_default, home, lab-guides, blog, projects, cert-roadmap, resume, contact}
```

## Content ops

```bash
hugo new lab-guides/my-lab/index.md
hugo new blog/my-post/index.md
hugo new projects/my-proj/index.md
```

Lab guide frontmatter: `topics`, `tools`, `difficulties`, `time`, `summary`. Add `topology.svg` inside the bundle to override ASCII placeholder.

## Config

`hugo.toml` — edit before deploy:

```toml
baseURL = "https://personal-website.pages.dev/"  # or your *.pages.dev / custom domain
[params]
  email = "hello[at]example.com"  # temp — replace
  github = "https://github.com/YOU"
  linkedin = "https://linkedin.com/in/YOU"
```

`data/certs.yaml` — cert timeline (completed / in-progress / planned).

## Deploy — GitHub → Cloudflare Pages

**GitHub (repo = `personal-website`)**

```bash
git init
git add .
git commit -m "feat: light 90s/OT portfolio — Hugo, Spokane clock, 4 labs"
git branch -M main
git remote add origin https://github.com/<YOU>/personal-website.git
git push -u origin main
```

Create repo via web UI if `gh` CLI not installed.

**Cloudflare Pages**

1. Dashboard → Workers & Pages → Create → Pages → Connect to Git → pick `personal-website`.
2. Build:
   - Framework: `Hugo`
   - Build command: `hugo --gc --minify`
   - Output: `public`
   - Root: `/`
3. Env var: `HUGO_VERSION = 0.160.1` (no `v`, must match local extended).
4. Deploy → pushes to `main` auto-deploy, PRs get preview URLs.
5. Custom domain later: Pages → Custom domains → add domain → CNAME verify.

No `NODE_VERSION` needed — vanilla JS only. Build log should show `hugo v0.160.1+extended`.

## Replace before going live

- `static/img/spokane-banner.svg` — swap for real bitmap if you get one (keep 560×140, 1-bit style)
- `hugo.toml` `baseURL` + `[params]` contact links
- `static/downloads/resume.pdf` — placeholder (3.5KB) → real PDF
- `content/**/*.md` — sample labs/posts/projects are placeholders
