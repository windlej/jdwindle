# jeremiah windle — spokane, wa

Simple Hugo site. Late-90s device UI, not a SaaS template.

```
hugo server -D         # local — http://localhost:1313
hugo --gc --minify     # build → public/
```

## Build yourself

1. Fork or clone this repo.
2. Cloudflare Pages → Create → Pages → Connect to Git → pick your fork.
3. Build command: `hugo --gc --minify`
   Output: `public`

That's it. Push to `main` auto-deploys.

Config lives in `hugo.toml`. Certs in `data/certs.yaml`.

— Spokane, WA. Monroe Street Bridge, 47.6588° N.
