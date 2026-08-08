"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/renderer/components/ui/dialog";
import { Button } from "@/renderer/components/ui/button";
import { Input } from "@/renderer/components/ui/input";
import { Label } from "@/renderer/components/ui/label";
import { Project, CreateProjectData } from "@todo/types";
import { Plus, Edit2, Trash2, Folder, X } from "lucide-react";
import { cn } from "@/renderer/lib/utils";

interface ProjectListProps {
  projects: Project[];
  onCreate: (data: CreateProjectData) => Promise<void>;
  onUpdate: (id: string, data: CreateProjectData) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  selectedProjectId?: string;
  onSelectProject: (projectId?: string) => void;
}

export function ProjectList({
  projects,
  onCreate,
  onUpdate,
  onDelete,
  selectedProjectId,
  onSelectProject,
}: ProjectListProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [newProjectName, setNewProjectName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) {
      setError("Project name is required");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await onCreate({ name: newProjectName.trim() });
      setNewProjectName("");
      setIsCreateOpen(false);
    } catch (err) {
      setError("Failed to create project. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !newProjectName.trim()) return;
    setLoading(true);
    try {
      await onUpdate(editingProject.id, { name: newProjectName.trim() });
      setEditingProject(null);
      setNewProjectName("");
    } catch (err) {
      setError("Failed to update project. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (project: Project) => {
    if (!confirm(`Delete "${project.name}"? This action cannot be undone.`)) return;
    setLoading(true);
    try {
      await onDelete(project.id);
    } catch (err) {
      setError("Failed to delete project. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (project: Project) => {
    setEditingProject(project);
    setNewProjectName(project.name);
  };

  const cancelEditing = () => {
    setEditingProject(null);
    setNewProjectName("");
    setError("");
  };

  return (
    <div className="space-y-4">
      {/* All Tasks / Today / Upcoming / Important / Completed - Virtual Projects */}
      <nav className="space-y-1" aria-label="Main views">
        {[
          { id: "all", label: "All Tasks", icon: Folder },
          { id: "today", label: "Today", icon: Folder },
          { id: "upcoming", label: "Upcoming", icon: Folder },
          { id: "important", label: "Important", icon: Folder },
          { id: "completed", label: "Completed", icon: Folder },
        ].map((view) => (
          <button
            key={view.id}
            onClick={() => onSelectProject(view.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              selectedProjectId === view.id
                ? "bg-violet-500/20 text-violet-400"
                : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            )}
          >
            <view.icon className="h-4 w-4" />
            {view.label}
          </button>
        ))}
      </nav>

      {/* Divider */}
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-zinc-700" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-zinc-950 text-zinc-500">Projects</span>
        </div>
      </div>

      {/* Project List */}
      <nav className="space-y-1" aria-label="Projects">
        {projects.map((project) => (
          <div key={project.id} className="relative">
            {editingProject?.id === project.id ? (
              <form onSubmit={handleUpdate} className="flex items-center gap-2 px-2">
                <Input
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="flex-1 text-sm"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Escape") cancelEditing();
                  }}
                />
                <Button type="submit" size="icon" variant="ghost" className="h-8 w-8" disabled={loading}>
                  <Plus className="h-4 w-4" />
                </Button>
                <Button type="button" size="icon" variant="ghost" className="h-8 w-8" onClick={cancelEditing}>
                  <X className="h-4 w-4" />
                </Button>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onSelectProject(project.id)}
                  className={cn(
                    "flex-1 flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left",
                    selectedProjectId === project.id
                      ? "bg-violet-500/20 text-violet-400"
                      : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                  )}
                >
                  <Folder className="h-4 w-4" />
                  <span className="truncate">{project.name}</span>
                </button>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => startEditing(project)}
                    disabled={loading}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    onClick={() => handleDelete(project)}
                    disabled={loading}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* Create Project Button */}
      <Button
        variant="outline"
        className="w-full justify-start gap-2"
        onClick={() => setIsCreateOpen(true)}
        disabled={loading}
      >
        <Plus className="h-4 w-4" />
        New Project
      </Button>

      {/* Create Project Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>New Project</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="project-name" className="text-sm font-medium">
                Name
              </Label>
              <Input
                id="project-name"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="Project name"
                className="w-full"
                autoFocus
                disabled={loading}
              />
            </div>
            {error && (
              <div className="text-sm text-red-400 bg-red-500/10 p-3 rounded-lg">
                {error}
              </div>
            )}
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading || !newProjectName.trim()}>
                {loading ? "Creating..." : "Create Project"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}