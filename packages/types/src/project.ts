/**
 * Project-related types
 */

export interface Project {
  id: string;
  name: string;
  color: string;
}

export interface CreateProjectData {
  name: string;
  color?: string;
}