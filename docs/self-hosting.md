# Self-Hosting Guide

`compliance-browser` is a statically exported Next.js application. There is no server runtime — the build output is a folder of plain HTML, CSS, and JavaScript files that can be served by any static file host.

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18.17 |
| npm | ≥ 9 |

---

## Building the Static Site

```bash
# Install dependencies
npm ci

# Produce a static export in the ./out/ directory
npm run build
```

After the build completes, all generated files are in `./out/`.

---

## Serving the Static Output

### Option A — Local preview (built-in)

```bash
npx serve out
```

Open <http://localhost:3000>.

### Option B — Nginx

```nginx
server {
    listen 80;
    server_name compliance.example.com;

    root /var/www/compliance-browser/out;
    index index.html;

    # Support Next.js static export URL structure
    location / {
        try_files $uri $uri.html $uri/ =404;
    }
}
```

Copy the `out/` folder to `/var/www/compliance-browser/out/` and reload Nginx.

### Option C — GitHub Pages

1. Push the repository to GitHub.
2. In **Settings → Pages**, set the source to **GitHub Actions**.
3. Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pages: write
      id-token: write
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: out
      - uses: actions/deploy-pages@v4
```

### Option D — Vercel / Netlify / Cloudflare Pages

These platforms detect Next.js automatically. Set the **build command** to `npm run build` and the **output directory** to `out`.

---

## Environment Variables

`compliance-browser` uses no server-side environment variables — all catalog data is bundled at build time from `public/data/`. No `.env` configuration is required for a standard deployment.

---

## Updating Catalog Data

The catalog JSON files live in `public/data/`:

```
public/
  data/
    regulations.json   # Regulation definitions
    use-cases.json     # Pre-built profile use-cases
```

Edit these files and re-run `npm run build` to publish updated catalog content.

---

## AGPL Compliance Requirement

`compliance-browser` is licensed under AGPL-3.0. Any modified version offered to users over a network **must** make the complete corresponding source code available. The built-in `SourceLink` component in the root layout satisfies AGPL §13 by linking to the public source repository. **Do not remove or hide this component.**

---

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| 404 on direct URL access | Host not configured for SPA routing | Set up `try_files` / custom 404 redirect to `index.html` |
| Blank page in production | JavaScript disabled or blocked | Enable JS; the app requires it for interactive features |
| Stale catalog data | `out/` was not rebuilt after data changes | Re-run `npm run build` |
