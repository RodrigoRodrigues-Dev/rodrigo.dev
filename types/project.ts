export interface ProjectTechnology {
  name: string;
  icon: string;
}

export interface ProjectHighlight {
  title: string;
  description: string;
}

export interface Project {
  id: number;
  title: string;
  routeName: string;
  sortOrder: number;
  year: number;
  category: string;
  description: string;
  highlights: ProjectHighlight[];
  imageUrl: string;
  imagePageUrl: string;
  imagePageWidth: number;
  imagePageHeight: number;
  vercelUrl: string;
  githubUrl: string;
  logoUrl: string;
  technologies: ProjectTechnology[];
  link?: string;
}

export interface ProjectCatalog {
  projects: Project[];
  source: 'sanity' | 'snapshot';
  authoritative: boolean;
}
