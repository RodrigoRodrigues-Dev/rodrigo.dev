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
  year: number;
  category: string;
  description: string;
  highlights: ProjectHighlight[];
  imageUrl: string;
  imagePageUrl: string;
  vercelUrl: string;
  githubUrl: string;
  logoUrl: string;
  technologies: ProjectTechnology[];
  link?: string;
}
