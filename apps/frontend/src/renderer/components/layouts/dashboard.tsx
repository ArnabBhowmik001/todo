"use client";

import { useState } from "react";
import { useTasks } from "@/renderer/hooks/useTasks";
import { useProjects } from "@/renderer/hooks/useProjects";
import { useToast } from "@/renderer/hooks/use-toast";
import { TaskList } from "../tasks/task-list";
import { Plus, Search, Filter } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "../ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "../ui/form";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Calendar } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { format } from "date-fns";
import { DatePicker } from "../ui/date-picker";
import type { Project, Task } from "@todo/types";

interface TaskFormData {
  title: string;
  description: string;
  projectId: string;
  dueDate?: string;
  important: boolean;
}

export function Dashboard() {
  const [selectedView, setSelectedView] = useState<string>("today");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  
  const { projects, loading: projectsLoading } = useProjects();
  
  const viewParams = selectedProjectId 
    ? { projectId: selectedProjectId }
    : selectedView !== "all" 
      ? { view: selectedView }
      : {};

  const { 
    tasks, 
    loading, 
    error, 
    createTask, 
    updateTask, 
    deleteTask, 
    toggleComplete, 
    toggleImportant,
    refetch 
  } = useTasks(viewParams);

  const { toast } = useToast();

  const handleCreateTask = async (data: TaskFormData) => {
    await createTask(data);
    toast({ title: "Task created successfully" });
    setShowCreateDialog(false);
  };

  const handleUpdateTask = async (data: TaskFormData) => {
    if (editingTask) {
      await updateTask(editingTask.id, data);
      toast({ title: "Task updated successfully" });
      setEditingTask(null);
    }
  };

  const handleDeleteTask = async (id: string) => {
    await deleteTask(id);
    toast({ title: "Task deleted successfully" });
  };

  const handleToggleComplete = async (id: string, completed: boolean) => {
    await toggleComplete(id, completed);
    toast({ title: completed ? "Task completed" : "Task marked incomplete" });
  };

  const handleToggleImportant = async (id: string, important: boolean) => {
    await toggleImportant(id, important);
    toast({ title: important ? "Task marked important" : "Task removed from important" });
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setShowCreateDialog(true);
  };

  const getViewTitle = () => {
    if (selectedProjectId) {
      const project = projects.find(p => p.id === selectedProjectId);
      return project ? project.name : "Project";
    }
    switch (selectedView) {
      case "today": return "Today";
      case "upcoming": return "Upcoming";
      case "completed": return "Completed";
      case "important": return "Important";
      default: return "All Tasks";
    }
  };

  const getViewDescription = () => {
    if (selectedProjectId) {
      return `Tasks in this project`;
    }
    switch (selectedView) {
      case "today": return "Tasks due today";
      case "upcoming": return "Upcoming tasks";
      case "completed": return "Completed tasks";
      case "important": return "Important tasks";
      default: return "All your tasks";
    }
  };

  return (
    <div className="flex flex-1 flex-col h-full">
      {/* Header */}
      <header className="h-16 border-b px-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">{getViewTitle()}</h1>
          <p className="text-sm text-zinc-500">{getViewDescription()}</p>
        </div>
        <div className="flex items-center gap-3">
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Task
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{editingTask ? "Edit Task" : "Create New Task"}</DialogTitle>
                <DialogDescription>
                  {editingTask ? "Update the task details below" : "Add a new task to your list"}
                </DialogDescription>
              </DialogHeader>
              <TaskForm
                onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
                initialData={editingTask ? {
                  title: editingTask.title,
                  description: editingTask.description,
                  projectId: editingTask.projectId || "",
                  dueDate: editingTask.dueDate,
                  important: editingTask.important,
                } : undefined}
                projects={projects}
                onClose={() => {
                  setShowCreateDialog(false);
                  setEditingTask(null);
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {/* Dashboard Content */}
      <section className="flex-1 p-6 overflow-auto">
        {error && (
          <div className="mb-4 p-4 bg-red-900/20 border border-red-900/50 rounded-lg text-red-400">
            {error}
          </div>
        )}
        
        <TaskList
          tasks={tasks}
          onToggleComplete={handleToggleComplete}
          onToggleImportant={handleToggleImportant}
          onDelete={handleDeleteTask}
          onEdit={handleEditTask}
          emptyMessage={
            selectedProjectId 
              ? "No tasks in this project yet."
              : selectedView === "completed"
                ? "No completed tasks yet."
                : selectedView === "important"
                  ? "No important tasks marked."
                  : "No tasks yet. Create one to get started!"
          }
          loading={loading}
        />
      </section>
    </div>
  );
}

function TaskForm({ 
  onSubmit, 
  initialData, 
  projects, 
  onClose 
}: { 
  onSubmit: (data: TaskFormData) => void;
  initialData?: TaskFormData;
  projects: Project[];
  onClose: () => void;
}) {
  const [formData, setFormData] = useState<TaskFormData>({
    title: "",
    description: "",
    projectId: "",
    dueDate: undefined,
    important: false,
    ...initialData,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Form onSubmit={handleSubmit}>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <FormField>
          <FormItem>
            <FormLabel>Title</FormLabel>
            <FormControl>
              <Input
                placeholder="Enter task title"
                value={formData.title}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setFormData(prev => ({ ...prev, title: e.target.value }));
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>
        
        <FormField>
          <FormItem>
            <FormLabel>Description</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Add a description (optional)"
                value={formData.description}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                  setFormData(prev => ({ ...prev, description: e.target.value }));
                }}
                className="min-h-[80px]"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField>
          <FormItem>
            <FormLabel>Project</FormLabel>
            <FormControl>
              <Select
                value={formData.projectId}
                onValueChange={(value: string) => {
                  setFormData(prev => ({ ...prev, projectId: value }));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a project" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: project.color }}
                        />
                        {project.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField>
          <FormItem>
            <FormLabel>Due Date</FormLabel>
            <FormControl>
              <DatePicker
                value={formData.dueDate ? new Date(formData.dueDate) : undefined}
                onChange={(date: Date | undefined) => {
                  const value = date ? format(date, "yyyy-MM-dd") : undefined;
                  setFormData(prev => ({ ...prev, dueDate: value }));
                }}
                placeholder="Pick a date"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField>
          <FormItem className="flex items-center gap-2">
            <FormControl>
              <input
                type="checkbox"
                checked={formData.important}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setFormData(prev => ({ ...prev, important: e.target.checked }));
                }}
                className="h-4 w-4 rounded border-zinc-600 text-violet-500 focus:ring-violet-500"
              />
            </FormControl>
            <FormLabel className="cursor-pointer">Mark as important</FormLabel>
            <FormMessage />
          </FormItem>
        </FormField>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!formData.title.trim()}>
            {initialData ? "Save Changes" : "Create Task"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

export default Dashboard;
