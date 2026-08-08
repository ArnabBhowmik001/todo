import { useState, useEffect, useCallback } from "react";
import type { Project, CreateProjectData } from "@todo/types";

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await window.todo?.projects.getAll();
      setProjects(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const createProject = async (data: CreateProjectData) => {
    const newProject = await window.todo?.projects.create(data);
    if (newProject) {
      setProjects(prev => [...prev, newProject]);
    }
    return newProject;
  };

  const updateProject = async (id: string, data: Partial<Project>) => {
    const updatedProject = await window.todo?.projects.update(id, data);
    if (updatedProject) {
      setProjects(prev => prev.map(p => p.id === id ? updatedProject : p));
    }
    return updatedProject;
  };

  const deleteProject = async (id: string) => {
    await window.todo?.projects.delete(id);
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  return {
    projects,
    loading,
    error,
    refetch: fetchProjects,
    createProject,
    updateProject,
    deleteProject,
  };
}