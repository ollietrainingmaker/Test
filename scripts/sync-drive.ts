#!/usr/bin/env tsx
/**
 * Drive -> R2 sync pipeline (Phase 3, TASK-034/035/036/037, brief §17).
 *
 * NOT implemented yet — this is the structural skeleton so Phase 3 has a
 * clear, correct shape to fill in. It requires credentials this sandbox
 * doesn't have (Google service account, R2 access keys) and network access
 * to googleapis.com / R2's S3-compatible endpoint, neither of which this
 * environment can reach — so real API calls are left as TODOs rather than
 * faked.
 *
 * Flow (brief §17):
 *   Google Drive API -> download original -> checksum -> image processor
 *   -> R2 upload -> manifest
 *
 * Idempotency: a file whose checksum matches the manifest is skipped; a
 * changed checksum produces a new hashed filename (never overwrite), so
 * CDN cache (immutable, brief §9) never goes stale.
 *
 * This script must never run as part of the production build — build
 * must not depend on Drive being reachable (brief §18, §29 Rule 3).
 * Run it manually or from a separate CI job, then commit the resulting
 * manifest + reference it from content files.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

interface ManifestEntry {
  fileId: string;
  name: string;
  checksum: string;
  r2Key: string;
  status: 'published' | 'draft';
}

type Manifest = ManifestEntry[];

const MANIFEST_PATH = join(process.cwd(), 'src', 'content', 'settings', 'asset-manifest.json');

function loadManifest(): Manifest {
  if (!existsSync(MANIFEST_PATH)) return [];
  return JSON.parse(readFileSync(MANIFEST_PATH, 'utf-8')) as Manifest;
}

function saveManifest(manifest: Manifest): void {
  mkdirSync(join(process.cwd(), 'src', 'content', 'settings'), { recursive: true });
  writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n');
}

function checksumOf(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex').slice(0, 12);
}

async function listDriveFiles(_folderId: string): Promise<Array<{ id: string; name: string }>> {
  // TODO (Phase 3): use googleapis' drive.files.list with the
  // GOOGLE_APPLICATION_CREDENTIALS service account, scoped to
  // GOOGLE_DRIVE_FOLDER_ID (see .env.example). Apply retry/backoff on
  // 403/429 per Google's quota guidance (brief §1, §6).
  throw new Error('listDriveFiles not implemented — Phase 3 (brief §17, TASK-034)');
}

async function downloadDriveFile(_fileId: string): Promise<Buffer> {
  // TODO (Phase 3): drive.files.get with alt=media.
  throw new Error('downloadDriveFile not implemented — Phase 3');
}

async function uploadToR2(_key: string, _buffer: Buffer, _contentType: string): Promise<void> {
  // TODO (Phase 3): S3-compatible PutObject against the R2 endpoint using
  // CLOUDFLARE_R2_ACCESS_KEY_ID / CLOUDFLARE_R2_SECRET_ACCESS_KEY.
  // Target bucket: CLOUDFLARE_R2_BUCKET (website-assets-prod, brief §20).
  throw new Error('uploadToR2 not implemented — Phase 3, brief §20');
}

async function main() {
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
  if (!folderId) {
    console.info(
      '[sync:drive] GOOGLE_DRIVE_FOLDER_ID is not set. Nothing to do yet — this is expected ' +
        'until Phase 3 credentials are configured (see .env.example).',
    );
    process.exit(0);
  }

  console.info('[sync:drive] Scanning Drive...');
  const manifest = loadManifest();
  const manifestByFileId = new Map(manifest.map((m) => [m.fileId, m]));

  const files = await listDriveFiles(folderId);
  console.info(`[sync:drive] Found ${files.length} file(s).`);

  let uploaded = 0;
  let unchanged = 0;

  for (const file of files) {
    const buffer = await downloadDriveFile(file.id);
    const checksum = checksumOf(buffer);
    const existing = manifestByFileId.get(file.id);

    if (existing && existing.checksum === checksum) {
      unchanged++;
      continue;
    }

    // TODO (Phase 3): run through process-images.ts here (resize, AVIF/
    // WebP, responsive widths — brief §8) before uploading, instead of
    // uploading the raw original.
    const r2Key = `images/${file.name.replace(/\.[a-z0-9]+$/i, '')}.${checksum}.webp`;
    await uploadToR2(r2Key, buffer, 'image/webp');

    manifestByFileId.set(file.id, {
      fileId: file.id,
      name: file.name,
      checksum,
      r2Key,
      status: 'published',
    });
    uploaded++;
  }

  saveManifest(Array.from(manifestByFileId.values()));
  console.info(`[sync:drive] Uploaded ${uploaded}, unchanged ${unchanged}. Manifest updated.`);
}

main().catch((err) => {
  console.error('[sync:drive] Failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
