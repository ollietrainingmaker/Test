#!/usr/bin/env tsx
/**
 * Content validator (brief §54, TASK-021/022 support).
 *
 * Astro's zod schema (src/content.config.ts) already validates shape and
 * types at build time. This script catches things zod can't: duplicate
 * slugs within a collection, and a couple of sanity checks that are
 * useful to run standalone/in CI before a full `astro build`.
 *
 * Exit code 0 = safe to build. Exit code 1 = critical error, per brief
 * §54: "Build phải fail nếu error severity là critical."
 *
 * Currently checks projects/ and articles/. Extend the COLLECTIONS list
 * below as new content types are added.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import matter from 'gray-matter';
import { load as loadYaml } from 'js-yaml';

const CONTENT_ROOT = join(process.cwd(), 'src', 'content');
const COLLECTIONS = ['projects', 'articles'] as const;
const REQUIRED_FIELDS = ['title', 'slug', 'description', 'date'] as const;

type Frontmatter = Record<string, unknown>;

interface Finding {
  severity: 'error' | 'warning';
  collection: string;
  file: string;
  message: string;
}

function walk(dir: string): string[] {
  let results: string[] = [];
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return results;
  }
  for (const entry of entries) {
    if (entry === '.gitkeep') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results = results.concat(walk(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function parseFrontmatter(filePath: string): Frontmatter | null {
  const ext = extname(filePath).toLowerCase();
  const raw = readFileSync(filePath, 'utf-8');
  try {
    if (ext === '.md' || ext === '.mdx') {
      return matter(raw).data as Frontmatter;
    }
    if (ext === '.yaml' || ext === '.yml') {
      return (loadYaml(raw) as Frontmatter) ?? {};
    }
  } catch {
    return null;
  }
  return null;
}

function validateCollection(collection: string): Finding[] {
  const findings: Finding[] = [];
  const dir = join(CONTENT_ROOT, collection);
  const files = walk(dir);
  const seenSlugs = new Map<string, string>();

  for (const file of files) {
    const relative = file.replace(process.cwd() + '/', '');
    const fm = parseFrontmatter(file);

    if (fm === null) {
      findings.push({
        severity: 'error',
        collection,
        file: relative,
        message: 'Could not parse frontmatter/YAML — check syntax.',
      });
      continue;
    }

    for (const field of REQUIRED_FIELDS) {
      if (fm[field] === undefined || fm[field] === null || fm[field] === '') {
        findings.push({
          severity: 'error',
          collection,
          file: relative,
          message: `Missing required field "${field}".`,
        });
      }
    }

    if (typeof fm.slug === 'string') {
      const existing = seenSlugs.get(fm.slug);
      if (existing) {
        findings.push({
          severity: 'error',
          collection,
          file: relative,
          message: `Duplicate slug "${fm.slug}" (also used in ${existing}).`,
        });
      } else {
        seenSlugs.set(fm.slug, relative);
      }
    }

    if (fm.cover && typeof fm.cover === 'object' && !('alt' in (fm.cover as object))) {
      findings.push({
        severity: 'error',
        collection,
        file: relative,
        message: 'cover image is missing alt text.',
      });
    }
  }

  return findings;
}

function main() {
  console.info('[validate:content] Scanning content collections...\n');

  let allFindings: Finding[] = [];
  let totalFiles = 0;

  for (const collection of COLLECTIONS) {
    const files = walk(join(CONTENT_ROOT, collection));
    totalFiles += files.length;
    allFindings = allFindings.concat(validateCollection(collection));
  }

  if (totalFiles === 0) {
    console.info(
      '[validate:content] No content files found yet (expected pre-Phase 2). Nothing to validate.\n',
    );
    process.exit(0);
  }

  const errors = allFindings.filter((f) => f.severity === 'error');
  const warnings = allFindings.filter((f) => f.severity === 'warning');

  for (const f of allFindings) {
    const tag = f.severity === 'error' ? '[ERROR]' : '[WARN] ';
    console.info(`${tag} ${f.collection}/${f.file}: ${f.message}`);
  }

  console.info(
    `\n[validate:content] ${totalFiles} file(s) checked — ${errors.length} error(s), ${warnings.length} warning(s).`,
  );

  if (errors.length > 0) {
    console.error('\n[validate:content] FAILED — fix critical errors above before building.');
    process.exit(1);
  }

  console.info('[validate:content] OK');
}

main();
