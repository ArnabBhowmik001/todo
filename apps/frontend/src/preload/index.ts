import { contextBridge, ipcRenderer } from "electron";

const API_BASE = "http://localhost:4000/api";

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `HTTP error ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

contextBridge.exposeInMainWorld("todo", {
  platform: () => process.platform,
  node: () => process.versions.node,
  chrome: () => process.versions.chrome,
  electron: () => process.versions.electron,
  
  // Task API
  tasks: {
    getAll: (params?: { projectId?: string; completed?: boolean; important?: boolean; view?: string }) => {
      const searchParams = new URLSearchParams();
      if (params?.projectId) searchParams.set("projectId", params.projectId);
      if (params?.completed !== undefined) searchParams.set("completed", String(params.completed));
      if (params?.important !== undefined) searchParams.set("important", String(params.important));
      if (params?.view) searchParams.set("view", params.view);
      const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
      return apiRequest<Task[]>(`/tasks${query}`);
    },
    getById: (id: string) => apiRequest<Task>(`/tasks/${id}`),
    create: (data: CreateTaskData) => apiRequest<Task>("/tasks", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: Partial<Task>) => apiRequest<Task>(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => apiRequest<void>(`/tasks/${id}`, { method: "DELETE" }),
  },
  
  // Project API
  projects: {
    getAll: () => apiRequest<Project[]>("/projects"),
    create: (data: CreateProjectData) => apiRequest<Project>("/projects", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: Partial<Project>) => apiRequest<Project>(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => apiRequest<void>(`/projects/${id}`, { method: "DELETE" }),
  },
});

// Type definitions for the API
interface Task {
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

interface Project {
  id: string;
  name: string;
  color: string;
}

interface CreateTaskData {
  title: string;
  description?: string;
  projectId?: string;
  dueDate?: string;
  important?: boolean;
}

interface CreateProjectData {
  name: string;
  color?: string;
}
