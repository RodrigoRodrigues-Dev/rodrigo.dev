import { defineStore } from 'pinia';
import type { Project, ProjectTechnology } from '~/types/project';

interface ProjectState {
  imageUrl: string | null;
  title: string | null;
  imagePageUrl: string | null;
  technologies: ProjectTechnology[] | null;
  vercelUrl: string | null;
  githubUrl: string | null;
  logoUrl: string | null;
  year: number | null;
  category: string | null;
  description: string | null;
}

export const useProjectStore = defineStore('project', {
  state: (): ProjectState => ({
    imageUrl: null,
    title: null,
    imagePageUrl: null,
    technologies: null,
    vercelUrl: null,
    githubUrl: null,
    logoUrl: null,
    year: null,
    category: null,
    description: null
  }),
  actions: {
    setProjectProps(projectData: Project): void {
      this.imageUrl = projectData.imageUrl;
      this.title = projectData.title;
      this.imagePageUrl = projectData.imagePageUrl;
      this.technologies = projectData.technologies;
      this.vercelUrl = projectData.vercelUrl;
      this.githubUrl = projectData.githubUrl;
      this.logoUrl = projectData.logoUrl;
      this.year = projectData.year;
      this.category = projectData.category;
      this.description = projectData.description;
    }
  },
  persist: true
});
