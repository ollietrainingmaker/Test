#!/usr/bin/env tsx
/**
 * Image processor (Phase 3, TASK-033, brief §8).
 *
 * NOT implemented yet. Intended to be called from sync-drive.ts for each
 * downloaded original, before upload. Skeleton only — pulling in an image
 * library (e.g. sharp) is a Phase 3 decision, not a Phase 0 one.
 *
 * For each original, must produce:
 *   - widths: 640 / 960 / 1280 / 1600 (RESPONSIVE_WIDTHS in src/lib/images.ts)
 *   - formats: AVIF (primary), WebP (fallback), JPG (fallback)
 *   - a blurDataURL placeholder for layout-stable loading
 *   - width/height so layout never shifts (brief §8, §25 CLS target)
 *
 * Naming: never overwrite — use a content-hashed filename so the CDN's
 * immutable cache (brief §9) is safe. sync-drive.ts already computes the
 * checksum used for this.
 */

export interface ProcessedVariant {
  width: number;
  format: 'avif' | 'webp' | 'jpg';
  key: string;
}

export async function processImage(
  _originalBuffer: Buffer,
  _baseKey: string,
): Promise<{ variants: ProcessedVariant[]; width: number; height: number; blurDataURL: string }> {
  // TODO (Phase 3): implement with sharp (or equivalent):
  //   1. read dimensions from the original
  //   2. for each RESPONSIVE_WIDTHS entry, resize (never upscale)
  //   3. encode to avif + webp + jpg
  //   4. generate a small (~20px) blurred base64 placeholder
  throw new Error('processImage not implemented — Phase 3 (brief §8, TASK-033)');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.info(
    '[process:images] This script is a library used by sync-drive.ts, not implemented as a ' +
      'standalone CLI yet. See TASK-033.',
  );
}
