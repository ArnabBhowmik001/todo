/**
 * Task-related types
 */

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

export interface CreateTaskData {
  title: string;
  description?: string;
  projectId?: string;
  dueDate?: string;
  important?: boolean;
}

export interface TaskQueryParams {
  projectId?: string;
  completed?: boolean;
  important?: boolean;
  view?: string;
}

export type TaskView = "today" | "upcoming" | "completed" | "important" | "all";