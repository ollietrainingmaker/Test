# Content Guide

## Where content lives

```
src/content/
├── projects/   # brief §14 schema
├── articles/   # brief §14 schema
└── settings/   # site-wide settings (Phase 2)
```

Each entry is a Markdown (`.md`/`.mdx`) or YAML file with frontmatter
matching the schema in `src/content.config.ts`. Required fields are
enforced two ways:

1. `astro build` / `astro check` — full type + shape validation (Zod).
2. `npm run validate:content` — catches duplicate slugs and a few things
   Zod can't (run this before opening a PR; CI runs it automatically).

## Project entry

```yaml
title: 'Project Alpha'
slug: 'project-alpha'
description: '...'
status: 'draft' # draft | published — only "published" entries render
featured: true
date: '2026-08-18'
cover:
  src: 'https://assets.example.com/images/project-alpha/cover-1280.webp'
  alt: '...' # required — accessibility, brief §36
tags:
  - campaign
cta:
  label: 'Explore'
  href: 'https://example.com'
  external: true
```

## Article entry

```yaml
title: '...'
slug: '...'
description: '...'
date: '2026-08-18'
author: '...'
status: 'draft'
cover:
  src: 'https://assets.example.com/...'
  alt: '...'
tags:
  - ...
```

## Images: never link Drive directly

`cover.src` (and any image referenced from content) must always be an
`assets.example.com` (R2/CDN) URL, never a Drive share link or a local
path pointing at an original. This is enforced by the schema (`z.string().url()`
plus reviewer discipline) but isn't currently auto-checked against the
asset manifest — see `scripts/sync-drive.ts` (Phase 3) for where that
manifest comes from.

## Publishing workflow (brief §7)

1. Upload originals to `Google Drive/Website/00_INBOX/`.
2. Name files `YYYY-MM-DD-[slug]-[index].[ext]` — never `IMG_1234.JPG`.
3. Move finished files to `01_READY/`.
4. Run `npm run sync:drive` (Phase 3 — not implemented yet in this
   scaffold; see the script for the intended flow).
5. Add/update the corresponding entry under `src/content/`.
6. `npm run validate:content && npm run build` locally.
7. `npm run preview` and check mobile + desktop.
8. Open a PR into `develop` (or `main` for hotfixes) — CI runs format,
   lint, validate, build.
9. After merge + Cloudflare Pages deploy, confirm on the live URL, then
   move the Drive files to `02_PUBLISHED/`.

## Naming rule

```
YYYY-MM-DD-[slug]-[index].[ext]
```

## Do not

- Write raw HTML into Markdown content unless you've checked it won't
  break sanitization (brief §21: no arbitrary HTML injection).
- Skip `alt` text on any image.
- Reuse a slug across two entries in the same collection.
- Commit content with `status: published` before it's actually reviewed.
