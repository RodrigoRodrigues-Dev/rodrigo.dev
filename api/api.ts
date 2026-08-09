import axios from 'axios';
import { ref } from 'vue';
import type { Project } from '~/types/project';

export const projects = ref<Project[]>([]);

export const fetchProjects = async () => {
  try {
    const response = await axios.get<Project[]>(
      'https://110cbe32dcdc6022.mokky.dev/projects'
    );
    projects.value = response.data;
  } catch (error) {
    console.error('Error fetching projects:', error);
  }
};
