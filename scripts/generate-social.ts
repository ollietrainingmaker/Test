#!/usr/bin/env tsx
/**
 * Social/OG image generator (Phase 5, TASK-041, brief §24).
 *
 * NOT implemented yet. Intended to generate 1200x630 Open Graph images:
 *   - /social/default.jpg (site-wide fallback, already referenced by
 *     src/components/Seo.astro)
 *   - /social/articles/[slug].jpg
 *   - /social/projects/[slug].jpg
 *
 * Until this exists, every page falls back to /social/default.jpg via
 * Seo.astro, so OG tags are never broken — just generic. Add a real
 * default.jpg to public/social/ before launch even if this script isn't
 * built yet (see docs/launch-runbook.md, T-3 days: Social preview QA).
 */

console.info(
  '[generate:social] Not implemented yet — see TASK-041. Add a static public/social/default.jpg ' +
    'in the meantime so OG previews are never broken.',
);
