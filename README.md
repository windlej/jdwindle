# jeremiah windle, spokane, wa

Simple Hugo site with a late-90s device UI.

```
hugo server -D         # local - http://localhost:1313
hugo --gc --minify     # build to public/
```

## Build yourself

1. Fork or clone this repo.
2. Cloudflare Pages → Create → Pages → Connect to Git → pick your fork.
3. Build command: `hugo --gc --minify`
   Output: `public`

Push to `main` to deploy.

Config lives in `hugo.toml`. Certs in `data/certs.yaml`.

Spokane, WA. Monroe Street Bridge, 47.6588 N.
