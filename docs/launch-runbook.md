# Launch Runbook

Status: **template — not yet executed.** This is written now (Phase 0) so
the team has it ready; most steps assume Phase 1–7 work is done first (see
`README.md` for phase list). Fill in the `TODO` placeholders as real
infrastructure (domain, Cloudflare account, Drive folder) is provisioned.

## T-7 days

- [ ] Freeze architecture (`docs/architecture.md`) — no new dependencies
      without an ADR.
- [ ] Freeze design.
- [ ] Audit all dependencies (brief §42 — each one justified).
- [ ] Verify domain: TODO — record registrar + DNS provider here.
- [ ] Verify Cloudflare account access (Pages, R2, Web Analytics).
- [ ] Verify R2 bucket (`website-assets-prod`) exists and custom domain
      (`assets.example.com` or real equivalent) is attached — not `r2.dev`.
- [ ] Verify Drive sync runs end-to-end against the real Drive folder.
- [ ] Generate all production social/OG assets (`public/social/`).

## T-3 days

- [ ] Full content QA (every published entry).
- [ ] Mobile QA (real devices where possible — brief §37).
- [ ] SEO QA (titles, descriptions, canonical, sitemap, robots).
- [ ] Social preview QA — paste real URLs into Facebook/Twitter/Zalo/
      Telegram debuggers.
- [ ] Load test: 100 / 500 / 1,000 concurrent requests against `/`,
      a project page, an article page, and an image-heavy page.
- [ ] Verify rollback: deploy a throwaway change, roll it back, confirm.

## T-1 day

- [ ] No non-critical code changes.
- [ ] Final deploy rehearsal on staging/preview.
- [ ] Back up the asset manifest (`src/content/settings/asset-manifest.json`).
- [ ] Confirm every external CTA link resolves (200, not 404).
- [ ] Confirm analytics is receiving events.
- [ ] Confirm contact form / CTA endpoints (if any) work end-to-end.

## T-2 hours

- [ ] Deploy release candidate.
- [ ] Smoke test: homepage, one article, one project, one image, one CTA.
- [ ] Verify CDN is caching (check `cf-cache-status` header).

## T-30 minutes

- [ ] Final production deploy.
- [ ] Re-run the T-2h smoke test against production.

## Launch — what to watch

- Traffic (Cloudflare Web Analytics)
- Error rate / 5xx (Cloudflare Pages dashboard)
- R2 storage + operations (Cloudflare dashboard)
- Pages build/deploy status
- Any external CTA destinations (are they also handling the traffic?)

## Incident response

### Website is blank / broken

1. Check the latest Cloudflare Pages deployment status.
2. Check browser console for a build/runtime error.
3. Roll back: Pages -> Deployments -> previous -> Rollback.

### Images not showing

1. Check R2 custom domain DNS + status.
2. Check Cloudflare cache status for the asset.
3. Check the object key actually exists in the bucket (path typo?).
4. Check CORS if the request is cross-origin.

### Drive sync fails

**Do not roll back the website for this.** The site keeps serving the
previous asset manifest. Fix the sync, re-run it, publish a new version
when ready.

### Worker/Functions quota exceeded

Check whether static traffic is accidentally being routed through a
Function — inspect `_routes.json` / `wrangler.toml` routing config. Static
requests must bypass Functions entirely (brief §10, §29).
