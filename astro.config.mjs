// @ts-check
import { defineConfig, envField } from 'astro/config';

// https://astro.build/config
//
// PHASE 0 NOTE (see docs/architecture.md):
// - output stays "static" — the whole site builds to plain HTML/CSS/JS at
//   build time and is served by Cloudflare Pages as static assets.
// - Do NOT add the Cloudflare adapter / SSR output here just to get a
//   contact form or one dynamic fragment working. Dynamic bits belong in
//   `/api/*` Cloudflare Pages Functions instead, added only in Phase 7 if a
//   real requirement shows up (see brief §10, §29).
export default defineConfig({
  output: 'static',
  site: process.env.PUBLIC_SITE_URL || 'https://example.com',

  // Typed, validated env vars (astro:env). Keeps PUBLIC_* / secret vars
  // explicit instead of relying on bare import.meta.env string access.
  env: {
    schema: {
      PUBLIC_SITE_URL: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_ASSET_URL: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_ANALYTICS_TOKEN: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
    },
  },

  build: {
    format: 'directory',
  },
});
