<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="public/brand/logo-light.svg">
    <img src="public/brand/logo-light.svg" width="240" alt="SNAIRK">
  </picture>
</p>

# Contributing to SNAIRK

This is a personal project. The repository isn't open to public pull requests and, per the [License](README.md#license) section, isn't licensed for reuse. This document is for future-me, or anyone with write access, working on it consistently.

Questions: [hello@stuxie.dev](mailto:hello@stuxie.dev).

## Local setup

```
git clone <repo-url>
cd SNAIRK
./dev-server.sh
```

Needs Node 22 or newer. `dev-server.sh` (or `.bat`) installs dependencies on first run and starts Vite with dev mode on; pass `--no-dev-mode` to see the site as production does, and `--lan` to open it from a phone or another device on your network (it prints the addresses to use).

## Conventions

- **Function components, plain CSS.** No CSS-in-JS and no UI framework. The recovered look of the main page is `src/styles/app.css`; additions are in `src/styles/extras.css`.
- **Content is data.** Replies, AIs, chat themes, features, pricing and FAQ live in `src/data/`. Adding a joke reply is a one-line edit to `replies.js`.
- **Routes live in `src/routes.js`.** Adding a page means adding an entry there (with a `group` from `sitemapGroups`, a `label` and a one-line `blurb`) and a component in `App.jsx`'s page map. The router, the `/sitemap/` page, `sitemap.xml` and pre-rendering all read that one list, so they can't drift apart; `tests/site.test.mjs` checks the sitemap page and `sitemap.xml` against it. Use trailing-slash paths (`/legal/privacy/`).
- **Every route is pre-rendered.** Keep components safe for server rendering: no `window`, `document` or `localStorage` during render, only in effects. Browser-only state (saved theme, saved AI) is applied after mount.
- **Keep it a parody.** Anything that looks like a claim about a real company should be obviously a joke, and the disclaimer stays visible on the main page.
- The footer version comes from `VERSION.md` at build time; `/changelogs/` renders `CHANGELOG.md` at build time.
- `reference/v1.0.7-build/` is the original compiled build. Don't edit it, and it is never deployed.

## Indexing and environments

`VITE_SITE_ENV` says which copy a build is. Only the deploy of `main` (`.github/workflows/pages.yml`) builds with `live`: its `robots.txt` advertises `sitemap.xml` and its pages carry no noindex. Every other build (`local` by default, `test` for pull request builds) still allows crawling in `robots.txt` but has no `Sitemap:` line, and every page carries `<meta name="robots" content="noindex, nofollow">`. The dev server and `npm run preview` also send an `X-Robots-Tag: noindex, nofollow` header. GitHub Pages can't send custom headers, which is fine because only the live copy is hosted there.

## Icons

`public/favicon.ico` (16/32/48), `favicon-32.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` and `apple-touch-icon.png` are all built from `public/brand/icon.svg` by `scripts/make-icons.mjs` (run by hand, see the comment at its top) and committed. `index.html` links them with `?v=` set to `VERSION.md` (by `vite.config.js`), so every pre-rendered page has the same icon tags and a release busts icon caches. `public/site.webmanifest` lists the 192, 512 and maskable 512 icons.

## Accessibility checks

Before a release: tab through the main page, check both themes, check at 360px wide, and check the animations stop under `prefers-reduced-motion`.

## Legal pages

All six live under `/legal/` (`privacy`, `terms`, `cookies`, `imprint`, `disclaimer`, `opt-out`) in `src/pages/Legal.jsx`. Keep them in sync with what the site actually does: if analytics, a form, or any new browser storage is ever added, the privacy and cookies pages need a real update.

## Versioning

This project uses [Date Versioning](https://datevers.ing). To release:

1. Add a `## vYY.MM.DD` entry at the top of `CHANGELOG.md`, with its sections in this order: Added, Changed, Fixed, Removed, Security, Deprecated.
2. Set `VERSION.md` to the same bare version (no `v`): today's **UTC** date as `YY.MM.DD`, or `YY.MM.DD-1`, `-2`… for later releases the same UTC day. Never a future date. Use UTC, not local time: just after midnight in the UK it is still the previous day in UTC.
3. Run the tests: `bash tests/version.sh` and `node --test tests/`.
4. On `test`, run `./commit.sh` (or `commit.bat` on Windows). It refuses to run on `main` or `staging`, checks the version, commits and tags `vYY.MM.DD`, and never pushes.
5. Push with `git push origin test --tags` and open a pull request into staging: `gh pr create --base staging --head test`.

## Branches and going live

- **`main` is what's live.** Nothing is pushed to it directly: it only changes when a pull request from `staging` is merged.
- **`staging` is the last check before live.** It only changes when a pull request from `test` is merged.
- **Work happens on `test`**, or on a feature branch off `test` that's merged back into it. Releases are made on `test` too; `commit.sh` / `commit.bat` refuse to run on `staging` or `main`.
- **Going live:** push `test` with its tag, open a pull request into staging (`gh pr create --base staging --head test`), check staging once it's merged, then open one from staging into main (`gh pr create --base main --head staging`).
- **Deploys:** only a merge into `main` deploys, to GitHub Pages (`.github/workflows/pages.yml`). There is no separate staging deployment; pull requests run the build (as a `test` copy) without deploying it.
- **Automatic AI-version releases follow the same path.** `.github/workflows/update-models.yml` commits and tags its releases on `test` as `github-actions[bot]`, pushes `test` with the new tag, and opens a `test` → `staging` pull request (or, if one is already open, comments the new release on it). It never pushes to `staging` or `main`, so an update only goes live once those pull requests are merged, like any other release. Pull `test` before working on it after one of those. If the repository's settings don't let GitHub Actions open pull requests (Settings → Actions → General → Workflow permissions), the workflow leaves a notice instead and the pull request is opened by hand.

## Deployment

Merges into `main` build and deploy to GitHub Pages through `.github/workflows/pages.yml` (Pages source must be set to **GitHub Actions**). Pull requests only run the build. See the README for custom domain and DNS steps.

## Before committing

- Run `node --test tests/` and `bash tests/version.sh`
- Run `npm run build` and `npm run preview`, then click through the main page, the chat, a legal page, `/changelogs/` and `/sitemap/`
- Check the browser console is clean
