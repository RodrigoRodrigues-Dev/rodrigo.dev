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
