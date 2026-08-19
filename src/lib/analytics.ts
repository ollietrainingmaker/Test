/**
 * Client-side event tracking helpers. Cloudflare Web Analytics loads
 * automatically from BaseLayout when PUBLIC_ANALYTICS_TOKEN is set; this
 * module is for the custom events listed in brief §34
 * (cta_click, external_link_click, project_open, article_open,
 * gallery_open, video_play) — implemented in Phase 4 (TASK-051, TASK-052).
 *
 * Not wired into any component yet. Left as a typed stub so Phase 4 has a
 * single place to implement, and so components can start calling
 * `trackEvent(...)` now without guessing at the API shape.
 */

export type AnalyticsEvent =
  | 'page_view'
  | 'cta_click'
  | 'external_link_click'
  | 'project_open'
  | 'article_open'
  | 'gallery_open'
  | 'video_play';

export function trackEvent(_name: AnalyticsEvent, _detail?: Record<string, string>): void {
  // Phase 4: dispatch to Cloudflare Web Analytics custom events (or a
  // beacon fallback). Intentionally a no-op until then so calling this
  // early is safe and never throws in production.
}
