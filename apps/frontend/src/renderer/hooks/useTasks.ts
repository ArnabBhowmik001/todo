import { useState, useEffect, useCallback } from "react";
import type { Task, CreateTaskData } from "@todo/types";

export function useTasks(params?: { projectId?: string; completed?: boolean; important?: boolean; view?: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await window.todo?.tasks.getAll(params);
      setTasks(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (data: CreateTaskData) => {
    const newTask = await window.todo?.tasks.create(data);
    if (newTask) {
      setTasks(prev => [newTask, ...prev]);
    }
    return newTask;
  };

  const updateTask = async (id: string, data: Partial<Task>) => {
    const updatedTask = await window.todo?.tasks.update(id, data);
    if (updatedTask) {
      setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));
    }
    return updatedTask;
  };

  const deleteTask = async (id: string) => {
    await window.todo?.tasks.delete(id);
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const toggleComplete = async (id: string, completed: boolean) => {
    await updateTask(id, { completed });
  };

  const toggleImportant = async (id: string, important: boolean) => {
    await updateTask(id, { important });
  };

  return {
    tasks,
    loading,
    error,
    refetch: fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleComplete,
    toggleImportant,
  };
}

export function useTask(id: string) {
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTask = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await window.todo?.tasks.getById(id);
      setTask(data || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch task");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchTask();
  }, [id, fetchTask]);

  return { task, loading, error, refetch: fetchTask };
}