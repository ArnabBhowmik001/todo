export {};

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  projectId?: string;
  dueDate?: string;
  important: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  color: string;
}

export interface CreateTaskData {
  title: string;
  description?: string;
  projectId?: string;
  dueDate?: string;
  important?: boolean;
}

export interface CreateProjectData {
  name: string;
  color?: string;
}

declare global {
  interface Window {
    todo?: {
      platform: () => NodeJS.Platform;
      node: () => string;
      chrome: () => string;
      electron: () => string;
      
      tasks: {
        getAll: (params?: { projectId?: string; completed?: boolean; important?: boolean; view?: string }) => Promise<Task[]>;
        getById: (id: string) => Promise<Task>;
        create: (data: CreateTaskData) => Promise<Task>;
        update: (id: string, data: Partial<Task>) => Promise<Task>;
        delete: (id: string) => Promise<void>;
      };
      
      projects: {
        getAll: () => Promise<Project[]>;
        create: (data: CreateProjectData) => Promise<Project>;
        update: (id: string, data: Partial<Project>) => Promise<Project>;
        delete: (id: string) => Promise<void>;
      };
    };
  }
}
