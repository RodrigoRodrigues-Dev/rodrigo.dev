import snapshot from '../../content-fallback/projects.json';
import { PROJECTS_QUERY } from '../../queries/projects';
import { resolveCatalog } from '../../shared/project-content';

export async function getProjectCatalog() {
  const config = useRuntimeConfig();
  return resolveCatalog({
    source: config.contentSource,
    snapshot,
    read: async () => {
      const projectId = config.sanityProjectId;
      const dataset = config.sanityDataset;
      if (!/^[a-z0-9]+$/.test(projectId) || !/^[a-z0-9_-]+$/.test(dataset)) {
        throw new Error('Sanity configuration missing or invalid');
      }
      const url = new URL(
        `https://${projectId}.apicdn.sanity.io/v2025-05-15/data/query/${dataset}`
      );
      url.searchParams.set('query', PROJECTS_QUERY);
      url.searchParams.set('perspective', 'published');
      const response = await fetch(url, { signal: AbortSignal.timeout(3500) });
      if (!response.ok) throw new Error('CMS read failed');
      const data = await response.json();
      return data.result;
    },
    onFallback: () =>
      console.warn('[portfolio] CMS unavailable/invalid; snapshot selected')
  });
}
