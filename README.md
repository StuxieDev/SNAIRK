<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="public/brand/logo-light.svg">
    <img src="public/brand/logo-light.svg" width="320" alt="SNAIRK">
  </picture>
</p>

# SNAIRK

### *Eight AIs. Zero useful answers. Infinite snairk.*

SNAIRK is a satirical parody of snarky AI chat products. Pick ChatGPT, Claude, Gemini, Grok, Copilot, Perplexity, Meta AI or SNAIRK (all of them at random) and get a canned, in-character brush-off in a chat window styled like the real thing. There is **no real AI**, nothing is sent anywhere, and it is **not affiliated** with any company it parodies.

- Vite, React and plain CSS; fonts self-hosted
- Every route is pre-rendered to static HTML and hydrated, so it hosts anywhere, including GitHub Pages
- Light and dark themes, keyboard accessible, reduced-motion aware, responsive from 360px
- No accounts, no ads, no analytics, no cookies

A personal [StuxieDev](https://stuxie.dev) project.

---

## Local development

```
./dev-server.sh                  # http://127.0.0.1:5173, dev mode on (shows the dev banner)
./dev-server.sh 3000 --no-dev-mode
./dev-server.sh --lan            # also reachable from phones on your network; prints the URLs
```

On Windows use `dev-server.bat`. The script runs `npm install` the first time. It sets `VITE_DEV_MODE=1`, which shows the dev banner; `?banner=soon,maintenance,site` previews the other banner variants (dev only). Plain `npm run dev` works too, without the banner.

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Client build, SSR build, then pre-render every route into `dist/` |
| `npm run preview` | Serve `dist/` locally |
| `node --test tests/` | Tests: Date Versioning, Discord previews, and the built site (sitemap, robots.txt and noindex per environment, icons) |
| `bash tests/version.sh` | Checks `VERSION.md` against the changelog |

## Structure

```
src/
  data/         replies (69 per AI), AIs, chat themes, features, pricing, FAQ, steps
  components/   Nav, Footer, ChatShell, Icon, SiteBanner, EasterEgg, DocPage
  pages/        Home, Legal (hub + six pages), Changelogs, Sitemap (grouped cards) / 404 / redirect
  lib/          changelog parser, head tags, colour helpers
  styles/       app.css (recovered look), banner.css, extras.css
  routes.js     every page and its sitemap group: the one list the router, /sitemap/, sitemap.xml and pre-renderer read
  config.js     site URL, environment (VITE_SITE_ENV), copyright start year, dev mode, version
scripts/        prerender.mjs (build), make-icons.mjs (builds the whole icon set, run by hand)
public/         og.png, icon set + site.webmanifest, brand logos, CNAME, .htaccess
tests/          node --test suites and version.sh
reference/      the original v1.0.7 build, kept for reference and never deployed
docs/           notes on what was recovered from that build
```

## Deployment (GitHub Pages)

1. In the repository settings, go to **Pages** and set **Source** to **GitHub Actions**.
2. Merge into `main` (work goes `test` → `staging` → `main` through pull requests; see [CONTRIBUTING.md](CONTRIBUTING.md#branches-and-going-live)). `.github/workflows/pages.yml` builds with Node and deploys `dist/` as the live copy; pull requests only run the build. There is no staging deployment.
3. Custom domain: the site URL lives in `src/config.js` (`SITE_URL`) and `public/CNAME` (currently `snairk.stuxie.dev`). Change both together if the domain changes. At your DNS provider, add a `CNAME` record for the subdomain pointing to `<owner>.github.io`, then set the custom domain in Pages settings and enable **Enforce HTTPS**.

`dist/` contains a real `index.html` per route, `404.html`, `sitemap.xml` and `robots.txt`. Only the live build (`VITE_SITE_ENV=live`, set by the workflow for `main`) advertises the sitemap in `robots.txt`; any other build marks every page `noindex, nofollow`. `public/.htaccess` is only for Apache hosting; GitHub Pages ignores it.

## AI versions

The model each AI is shown with ("GPT-6.1 Sol · OpenAI", "Opus 5.5 · Anthropic"…) lives in `src/data/models.json`; the picker, the chat windows and the canned replies (`{model}` in `src/data/replies.js`) all read it. `.github/workflows/update-models.yml` runs `scripts/update-models.mjs` every day at 06:17 UTC: it reads [OpenRouter's public model list](https://openrouter.ai/api/v1/models), picks the newest model in each AI's flagship family, and if any changed, commits the new list to the `models` branch, which holds nothing but `models.json`, and rebuilds the live site. The site's build (`.github/workflows/pages.yml`) takes `models.json` from that branch, so a new model goes live without a release or a pull request; the copy in `src/data/models.json` is only the fallback for local builds and for when the branch can't be read. Copilot follows ChatGPT, since it runs on OpenAI's models. Run it by hand with `node scripts/update-models.mjs`, or from the Actions tab (**Update AI versions → Run workflow**).

## Versioning

This project uses [Date Versioning](https://datevers.ing): each release is numbered by its UTC release date as `YY.MM.DD` (for example `26.10.23`), with `-1`, `-2`… for later releases the same day. See [CHANGELOG.md](CHANGELOG.md) for what changed in each release and [CONTRIBUTING.md](CONTRIBUTING.md) for the release steps.

## License

&copy; 2026 StuxieDev. All rights reserved. This repository is not licensed for reuse or redistribution. Third-party names and marks belong to their owners and are used only to identify what is parodied.
