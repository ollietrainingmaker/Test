/**
 * Helpers for building responsive <picture> sources against the R2/CDN
 * asset host. The Drive → R2 pipeline (Phase 3, scripts/process-images.ts)
 * is expected to emit files at the widths below, named
 * `<key>-<width>.<format>`, per brief §8.
 *
 * IMPORTANT: this file must only ever build URLs against PUBLIC_ASSET_URL.
 * It must never reference Google Drive — see brief §6, REQ-PERF-001.
 */

export const RESPONSIVE_WIDTHS = [640, 960, 1280, 1600] as const;
export const IMAGE_FORMATS = ['avif', 'webp', 'jpg'] as const;

export function assetUrl(key: string): string {
  const base = import.meta.env.PUBLIC_ASSET_URL?.replace(/\/$/, '') ?? '';
  if (!base) {
    // Fail loudly at build time rather than silently pointing at nothing —
    // an empty asset host would otherwise surface as broken images (brief
    // acceptance criteria: "No broken image").
    throw new Error('PUBLIC_ASSET_URL is not set. Configure it in .env before building images.');
  }
  return `${base}/${key.replace(/^\//, '')}`;
}

export function srcsetFor(key: string, format: (typeof IMAGE_FORMATS)[number]): string {
  const withoutExt = key.replace(/\.[a-z0-9]+$/i, '');
  return RESPONSIVE_WIDTHS.map((w) => `${assetUrl(`${withoutExt}-${w}.${format}`)} ${w}w`).join(
    ', ',
  );
}
