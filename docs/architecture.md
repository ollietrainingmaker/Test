# Architecture

## Summary

A static-first content/marketing website. It must survive a burst of
~1,000 visitors in a day at close to $0 hosting cost, without depending on
any single application server.

```
Google Drive (originals)
      | manual sync, not a build-time dependency
      v
Sync pipeline (scripts/sync-drive.ts)
      | resize, optimize, checksum, upload
      v
Cloudflare R2 (production image storage)
      | custom domain + Cloudflare cache
      v
assets.example.com
      ^
      | referenced by URL, at build time
Astro (static build) --> Cloudflare Pages --> User
```

Two independent pipelines meet only through committed content files and a
committed asset manifest:

1. **Content pipeline**: Markdown/YAML in `src/content/` -> `astro build`
   -> static HTML on Cloudflare Pages.
2. **Asset pipeline**: Google Drive -> `scripts/sync-drive.ts` -> Cloudflare
   R2 -> referenced by URL from content files.

Neither pipeline is a runtime dependency of the other. If Drive sync is
broken, the site still builds and serves the last-published assets.

## Why this stack

| Layer          | Choice                     | Why                                                                                                          | Free tier (verify before launch — changes over time)                                                                  |
| -------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Frontend       | Astro + TypeScript         | Static-first by default, ships near-zero JS, strong content-collection support, easy Cloudflare Pages target | n/a                                                                                                                   |
| Hosting        | Cloudflare Pages           | Static asset requests are served free and aren't metered like Functions/Workers requests                     | Free plan supports static sites; build limits apply — check current docs before launch                                |
| Images         | Cloudflare R2              | No egress fee, S3-compatible, supports a custom domain that goes through Cloudflare's cache                  | 10 GB-month storage, 1M Class A + 10M Class B ops/month at time of writing — **verify current numbers before launch** |
| Source assets  | Google Drive               | Team already works there; good for originals, bad as a production CDN (quota, rate limits, no cache control) | n/a — not a production dependency                                                                                     |
| Content        | Markdown/YAML files, no DB | Content volume for V1 doesn't justify a database; git gives free versioning + rollback                       | n/a                                                                                                                   |
| Analytics      | Cloudflare Web Analytics   | Free, privacy-first, single script tag                                                                       | Free                                                                                                                  |
| Bot protection | Cloudflare Turnstile       | Only needed once a form exists (not in V1)                                                                   | Free                                                                                                                  |

**Free tier numbers above were accurate as of the brief's authoring and
should be re-verified against Cloudflare's current docs before launch —
they are the kind of detail that changes.**

## Hard rules (do not violate without an ADR — see below)

1. The browser never talks to Google Drive. Drive is a source-management
   tool, not a delivery layer.
2. R2 (via a custom domain) is the only production image host.
3. Static asset requests never pass through a Cloudflare Worker/Pages
   Function. If a dynamic route is added (`/api/*`), scope it narrowly with
   `_routes.json` so everything else keeps bypassing it.
4. No database is added "to be safe." Cloudflare D1 is added only when a
   concrete feature (e.g. form submissions) needs it — see
   [Database evolution](#database-evolution).
5. No secret is readable from browser code. Only `PUBLIC_`-prefixed env
   vars may ship in the client bundle (see `.env.example`).
6. A failed content sync or a failed image sync must not take the
   production site down — it must keep serving the last good build.
7. Every deploy must be one click away from rollback (Cloudflare Pages ->
   Deployments -> previous -> Rollback).

## Request path (production)

```
User
 -> Cloudflare CDN (edge cache)
 -> Cloudflare Pages (static HTML/CSS/JS)

Images referenced in that HTML
 -> Cloudflare CDN (edge cache)
 -> R2 custom domain (assets.example.com)
```

No request in the above path touches Google Drive, a database, or a
Worker. That's what makes the ~1,000 users/day target trivial for this
architecture rather than something to be engineered for specifically —
the harder discipline is _not_ adding a dynamic dependency later without
re-justifying it (see [ADRs](#architecture-decision-records)).

## Database evolution

- **Stage 0 (current)**: no database. Content lives in
  `src/content/**/*.{md,yaml}`, validated by `src/content.config.ts` (Zod)
  and `scripts/validate-content.ts`.
- **Stage 1**: Cloudflare D1, added only for a concrete need (e.g. form
  submissions), not "to be future-proof."
- **Stage 2**: D1 + a Worker API, if the site grows real dynamic surface
  area.
- **Stage 3**: only if the product becomes a real application — out of
  scope for V1/V1.5.

## Failure modes and fallbacks

| If this breaks | The site...                                                                                         |
| -------------- | --------------------------------------------------------------------------------------------------- |
| Analytics      | Still works — analytics is a non-blocking script tag                                                |
| Google Drive   | Still works — Drive isn't queried at request time or build time unless `sync:drive` is run manually |
| Sync pipeline  | Still works — serves the last committed manifest/assets                                             |
| A single image | Should show a fallback (Phase 2/3 — not yet implemented)                                            |
| A bad deploy   | Roll back via Cloudflare Pages dashboard                                                            |

## Architecture Decision Records

Significant deviations from this document should be recorded as an ADR
(see the brief §64 for the format: Decision / Reason / Rejected / Why
rejected). None exist yet for this Phase 0 scaffold — the choices above
are the defaults from the project brief, not yet revisited.

## Open questions for Phase 1+

- Real domain name and DNS provider confirmation.
- Whether Next.js is preferred over Astro after all (brief allows it, but
  the static-first rule applies either way).
- Actual content volume/shape, to confirm Markdown vs. MDX vs. YAML
  per collection.
