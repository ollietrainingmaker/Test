# Operations Guide

## Day-to-day

| Task                       | Command                                |
| -------------------------- | -------------------------------------- |
| Local dev server           | `npm run dev`                          |
| Type-check + build         | `npm run build`                        |
| Preview production build   | `npm run preview`                      |
| Lint                       | `npm run lint` (or `npm run lint:fix`) |
| Format                     | `npm run format`                       |
| Validate content           | `npm run validate:content`             |
| Full CI check locally      | `npm run ci`                           |
| Sync Drive -> R2 (Phase 3) | `npm run sync:drive`                   |

## Monitoring checklist

Track in the Cloudflare dashboard (no separate observability stack needed
for V1 — brief §50):

- Page views, unique visitors, top pages, top referrers (Web Analytics)
- CTA clicks, 404s (once Phase 4 events are wired up)
- R2 storage + operations
- Pages build status / deployment status
- Workers/Functions request count, if any `/api/*` routes exist

## Backups

| What                        | Where                                                                                                                                                                      |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Image originals             | Google Drive (source of truth — never delete after publish)                                                                                                                |
| Optimized production assets | R2 (regenerable from Drive if lost)                                                                                                                                        |
| Source code + content       | Git (GitHub)                                                                                                                                                               |
| Asset manifest              | Committed to Git alongside content (`src/content/settings/asset-manifest.json`)                                                                                            |
| Cloudflare config           | This repo (`wrangler.toml`) + Cloudflare dashboard — document any dashboard-only settings (custom domains, cache rules) somewhere durable, e.g. this file, once configured |

R2 is never the only copy of an original — Drive is.

## Disaster recovery

- **R2 lost**: originals are still in Drive. Re-run `sync:drive` to
  rebuild the asset set from scratch.
- **Git lost**: clone from a backup remote; content still exists in Drive
  for images, but page/copy content only exists in Git — this is why
  content should never live _only_ in someone's local working copy.
- **Cloudflare account issue**: DNS and config should be documented (this
  file + `wrangler.toml`) well enough to recreate Pages/R2 on a new
  account if it ever came to that.

## Rollback

Cloudflare Pages -> Deployments -> pick previous deployment -> Rollback.
No SSH, no manual server state to reconcile — this is why the static-first
architecture matters operationally, not just for cost.

## Secrets

Never in Git. See `.env.example` for the full list and `.gitignore` for
what's excluded. Production secrets live in:

- Cloudflare Pages dashboard -> Settings -> Environment variables (for
  `PUBLIC_*` build-time vars and any Pages Functions secrets)
- CI secret store (GitHub Actions secrets) for anything `sync:drive` needs
  when it's eventually run from CI (Phase 3+)

If a secret leaks, rotate it immediately (Cloudflare API token, R2 keys,
Google service account key) — don't just remove it from the file.
