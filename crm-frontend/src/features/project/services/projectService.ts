import api from '../../../services/api';
import { Project, ProjectSearchCriteria } from '../types/project.types';

const API_URL = '/api/projects';

const mapToBackend = (project: Partial<Project>) => {
  const mapped = { ...project } as any;
  if (project.type) mapped.projectType = project.type;
  if (project.plannedEndDate) mapped.endDate = project.plannedEndDate;
  if (project.estimatedBudget) mapped.budget = project.estimatedBudget;

  // Remove frontend-only properties to avoid Jackson UnrecognizedPropertyException
  delete mapped.type;
  delete mapped.plannedEndDate;
  delete mapped.estimatedBudget;
  delete mapped.health;
  delete mapped.completionPercentage;

  // Remove empty strings for numeric/date fields to avoid Jackson InvalidFormatException
  if (mapped.projectManagerId === "") delete mapped.projectManagerId;
  if (mapped.startDate === "") delete mapped.startDate;
  if (mapped.endDate === "") delete mapped.endDate;
  if (mapped.budget === "") delete mapped.budget;

  return mapped;
};

const mapToFrontend = (data: any): Project => {
  return {
    ...data,
    type: data.projectType,
    plannedEndDate: data.endDate,
    estimatedBudget: data.budget,
  };
};

class ProjectService {
  async getProjects(): Promise<Project[]> {
    try {
      const response = await api.get(API_URL);
      // Handle pagination wrapper if present
      const content = response.data?.content || response.data?.data?.content || response.data || [];
      return Array.isArray(content) ? content.map(mapToFrontend) : [];
    } catch (e: any) {
      console.error("GET PROJECTS ERROR:", e.response?.data?.message || e.message);
      throw e;
    }
  }

  async getProjectById(id: string): Promise<Project> {
    try {
      const response = await api.get(`${API_URL}/${id}`);
      return mapToFrontend(response.data);
    } catch (e: any) {
      console.error("GET PROJECT BY ID ERROR:", e.response?.data?.message || e.message);
      throw e;
    }
  }

  async createProject(project: Partial<Project>) {
    try {
      const response = await api.post(API_URL, mapToBackend(project));
      return mapToFrontend(response.data);
    } catch (e: any) {
      console.error("CREATE PROJECT ERROR:", e.response?.data || e.message);
      throw e;
    }
  }

  async updateProject(id: string, project: Partial<Project>) {
    const response = await api.put(`${API_URL}/${id}`, mapToBackend(project));
    return mapToFrontend(response.data);
  }

  async deleteProject(id: string) {
    const response = await api.delete(`${API_URL}/${id}`);
    return response.data;
  }

  async getDashboardStats() {
    const response = await api.get(`${API_URL}/dashboard/stats`);
    return response.data;
  }
}

export const projectService = new ProjectService();
