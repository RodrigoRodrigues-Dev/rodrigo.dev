import type { Project, ProjectCatalog } from '../types/project.ts';

const record = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string =>
  typeof v === 'string' && v.trim().length > 0;
const integer = (v: unknown): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v);

export function httpsUrl(value: unknown): value is string {
  if (!text(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function cloudinaryUrl(value: unknown): value is string {
  return (
    httpsUrl(value) &&
    new URL(value).hostname === 'res.cloudinary.com' &&
    /^\/[^/]+\/image\/upload\/.+/.test(new URL(value).pathname)
  );
}

function snapshotImage(value: unknown): value is string {
  return (
    text(value) &&
    /^\/content-fallback\/[a-zA-Z0-9_.-]+\.(?:png|webp|jpe?g|svg)$/.test(
      value
    ) &&
    !value.includes('..')
  );
}

export function validRouteName(value: unknown): value is string {
  return (
    text(value) &&
    value === value.trim() &&
    value.length <= 160 &&
    !Array.from(value).some(
      (char) => '/#?%\\'.includes(char) || char.charCodeAt(0) < 32
    ) &&
    value !== '.' &&
    value !== '..'
  );
}

export function validateProject(
  value: unknown,
  mode: 'sanity' | 'snapshot'
): value is Project {
  if (!record(value)) return false;
  const image = mode === 'sanity' ? cloudinaryUrl : snapshotImage;
  return (
    integer(value.id) &&
    value.id >= 0 &&
    text(value.title) &&
    validRouteName(value.routeName) &&
    integer(value.sortOrder) &&
    value.sortOrder >= 0 &&
    integer(value.year) &&
    value.year >= 1900 &&
    value.year <= 2100 &&
    text(value.category) &&
    text(value.description) &&
    image(value.imageUrl) &&
    image(value.imagePageUrl) &&
    integer(value.imagePageWidth) &&
    value.imagePageWidth > 0 &&
    integer(value.imagePageHeight) &&
    value.imagePageHeight > 0 &&
    image(value.logoUrl) &&
    httpsUrl(value.vercelUrl) &&
    httpsUrl(value.githubUrl) &&
    (value.link === undefined || httpsUrl(value.link)) &&
    Array.isArray(value.highlights) &&
    value.highlights.every(
      (h) => record(h) && text(h.title) && text(h.description)
    ) &&
    Array.isArray(value.technologies) &&
    value.technologies.length > 0 &&
    value.technologies.every(
      (t) =>
        record(t) &&
        text(t.name) &&
        text(t.icon) &&
        /^[\w-]+:[\w-]+$/.test(t.icon)
    )
  );
}

export function validateCatalog(
  value: unknown,
  mode: 'sanity' | 'snapshot'
): Project[] {
  if (
    !Array.isArray(value) ||
    !value.length ||
    !value.every((p) => validateProject(p, mode))
  ) {
    throw new Error('Catalog empty or invalid');
  }
  const seenIds = new Set<number>();
  const seenRoutes = new Set<string>();
  for (const p of value) {
    const name = p.routeName.toLowerCase();
    if (seenIds.has(p.id) || seenRoutes.has(name))
      throw new Error('Duplicate project identifier');
    seenIds.add(p.id);
    seenRoutes.add(name);
  }
  return [...value].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title)
  );
}

export async function resolveCatalog(options: {
  source: string;
  snapshot: unknown;
  read: () => Promise<unknown>;
  onFallback?: () => void;
}): Promise<ProjectCatalog> {
  let snapshot: Project[] = [];
  try {
    snapshot = validateCatalog(options.snapshot, 'snapshot');
  } catch {
    /* fail closed */
  }
  if (options.source === 'sanity') {
    try {
      const projects = validateCatalog(await options.read(), 'sanity');
      if (
        snapshot.some(
          (local) =>
            !projects.some(
              (remote) =>
                remote.routeName.toLowerCase() === local.routeName.toLowerCase()
            )
        )
      ) {
        throw new Error('CMS catalog missing snapshot routes');
      }
      return { projects, source: 'sanity', authoritative: true };
    } catch {
      options.onFallback?.();
    }
  }
  return { projects: snapshot, source: 'snapshot', authoritative: false };
}

export function findProject(
  catalog: ProjectCatalog,
  name: string
): Project | undefined {
  return catalog.projects.find(
    (p) => p.routeName.toLowerCase() === name.toLowerCase()
  );
}
