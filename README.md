# Website

Static-first content/marketing website. Astro + TypeScript, hosted on
Cloudflare Pages, images published via Google Drive → Cloudflare R2.

See `docs/architecture.md` for the full design and the reasoning behind
every major decision — this README is just the "get it running" version.

## Stack

- **Frontend**: Astro (static output) + TypeScript
- **Hosting**: Cloudflare Pages
- **Images**: Cloudflare R2 (production) ← synced from Google Drive (source)
- **Content**: Markdown/YAML content collections, no database in V1
- **Analytics**: Cloudflare Web Analytics
- **Bot protection**: Cloudflare Turnstile (only if/when a form exists)

## Getting started

```bash
npm install
cp .env.example .env   # fill in PUBLIC_SITE_URL / PUBLIC_ASSET_URL at minimum
npm run dev
```

## Scripts

| Command                           | What it does                                                      |
| --------------------------------- | ----------------------------------------------------------------- |
| `npm run dev`                     | Local dev server                                                  |
| `npm run build`                   | Type-check (`astro check`) + static build to `dist/`              |
| `npm run preview`                 | Serve the built `dist/` locally                                   |
| `npm run lint` / `lint:fix`       | ESLint over `.ts`/`.astro`                                        |
| `npm run format` / `format:check` | Prettier                                                          |
| `npm run validate:content`        | Check content collections for missing fields / duplicate slugs    |
| `npm run sync:drive`              | Drive → R2 asset sync (Phase 3 — currently a documented skeleton) |
| `npm run ci`                      | Everything CI runs, in order                                      |

## Project status

This is the **Phase 0 (Foundation)** scaffold. See the phase list below —
everything past Phase 0 is intentionally not built yet, so the repo
doesn't pretend to be further along than it is.

- [x] **Phase 0 — Foundation**: repo, Astro, TypeScript, lint, formatting,
      base layout, Cloudflare Pages config, env var handling, docs
- [ ] Phase 1 — Design system (real tokens, typography, components)
- [ ] Phase 2 — Website (home, about, projects, articles, detail pages, SEO)
- [ ] Phase 3 — Asset system (R2 bucket + custom domain, image processor,
      Drive sync, manifest)
- [ ] Phase 4 — Analytics (CTA/outbound click events)
- [ ] Phase 5 — QA (cross-browser, mobile, Lighthouse, a11y, broken links)
- [ ] Phase 6 — Load testing (100 / 500 / 1,000 concurrent)
- [ ] Phase 7 — Launch

## Repository layout

```
src/
├── components/     Header, Footer, Seo, (more in Phase 1/2)
├── layouts/         BaseLayout
├── pages/            index, 404, projects/[slug] + articles/[slug] (Phase 2)
├── content/          projects/, articles/, settings/ — Markdown/YAML
├── styles/           tokens.css (placeholder), global.css
└── lib/              content.ts, images.ts, analytics.ts

scripts/            sync-drive.ts, process-images.ts, validate-content.ts,
                    generate-social.ts

docs/               architecture.md, content-guide.md, launch-runbook.md,
                    operations.md

tests/              unit/, integration/, e2e/ (Phase 8)
```

## Hard rules (do not violate without an ADR)

1. The browser never loads images directly from Google Drive.
2. Google Drive is source-management only, never production delivery.
3. Cloudflare R2 (via custom domain) is the only production image host.
4. Static requests never route through a Cloudflare Worker/Function.
5. No database unless a concrete feature needs one.
6. No secret is ever readable from client-side code.
7. A failed content/asset sync must never take the live site down.
8. Every deploy must be one click from rollback.

Full reasoning for each of these is in `docs/architecture.md`.

## Contributing

- Branch from `develop`; `main` is production.
- CI (`.github/workflows/ci.yml`) runs format/lint/validate/build on every
  push and PR. It does not deploy — Cloudflare Pages' Git integration
  handles that directly so rollback stays a one-click dashboard action.
- Run `npm run ci` locally before opening a PR.
