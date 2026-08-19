import { getCollection, type CollectionEntry } from 'astro:content';

/**
 * Thin helpers over Astro content collections. Kept intentionally small in
 * Phase 0 — real filtering/sorting/pagination logic lands in Phase 2
 * (TASK-023..025) once the page templates that consume it exist.
 */

export async function getPublishedProjects(): Promise<CollectionEntry<'projects'>[]> {
  const all = await getCollection('projects');
  return all
    .filter((entry) => entry.data.status === 'published')
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getPublishedArticles(): Promise<CollectionEntry<'articles'>[]> {
  const all = await getCollection('articles');
  return all
    .filter((entry) => entry.data.status === 'published')
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
