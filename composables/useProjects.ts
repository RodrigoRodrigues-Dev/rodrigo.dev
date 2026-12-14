import type { ProjectCatalog } from '~/types/project';

export function useProjects() {
  return useAsyncData<ProjectCatalog>('portfolio-projects', () =>
    $fetch('/api/projects')
  );
}
