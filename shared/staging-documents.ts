import { validateCatalog } from './project-content.ts';
import type { Project } from '../types/project.ts';

export const STAGING_PROJECT_ID = 'q33ckdsi';
export const STAGING_DATASET = 'staging';

async function key(kind: string, index: number) {
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(kind + ':' + index)
  );
  return [...new Uint8Array(bytes)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 16);
}

export async function stagingDocuments(raw: unknown) {
  const projects = validateCatalog(raw, 'sanity');
  return Promise.all(
    projects.map(async (project: Project) => ({
      ...project,
      _id: 'portfolio-project-' + project.id,
      _type: 'project',
      technologies: await Promise.all(
        project.technologies.map(async (item, index) => ({
          ...item,
          _key: await key('technology', index),
          _type: 'technology'
        }))
      ),
      highlights: await Promise.all(
        project.highlights.map(async (item, index) => ({
          ...item,
          _key: await key('highlight', index),
          _type: 'highlight'
        }))
      )
    }))
  );
}

type PortfolioDocument = Awaited<ReturnType<typeof stagingDocuments>>[number];

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !['_rev', '_createdAt', '_updatedAt'].includes(key))
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, canonical(item)])
    );
  }
  return value;
}

export function sameDocument(actual: unknown, expected: PortfolioDocument) {
  return (
    JSON.stringify(canonical(actual)) === JSON.stringify(canonical(expected))
  );
}

// Fail closed on a divergent source or destination; do not touch revisions of
// documents that are already identical to the approved catalog.
export function missingDocuments(
  expected: PortfolioDocument[],
  existing: unknown[]
): PortfolioDocument[] {
  for (const item of existing) {
    if (!item || typeof item !== 'object')
      throw new Error('Documento inválido.');
    const id = (item as { _id?: string })._id;
    const match = expected.find((doc) => doc._id === id);
    if (!match || !sameDocument(item, match)) {
      throw new Error(
        'Catálogo existente diverge do aprovado; nenhuma escrita.'
      );
    }
  }
  return expected.filter(
    (doc) =>
      !existing.some((item) => (item as { _id?: string })._id === doc._id)
  );
}
