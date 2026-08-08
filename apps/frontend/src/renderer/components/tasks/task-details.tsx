"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/renderer/components/ui/dialog";
import { Button } from "@/renderer/components/ui/button";
import { Input } from "@/renderer/components/ui/input";
import { Textarea } from "@/renderer/components/ui/textarea";
import { Label } from "@/renderer/components/ui/label";
import { DatePicker } from "@/renderer/components/ui/date-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/renderer/components/ui/select";
import { Task, Project } from "@todo/types";
import { X, Calendar, Flag, Check, Save, Loader2, Trash2 } from "lucide-react";
import { format, parseISO, isValid } from "date-fns";

interface TaskDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  projects: Project[];
  onUpdate: (id: string, data: Partial<Task>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TaskDetailsModal({
  open,
  onOpenChange,
  task,
  projects,
  onUpdate,
  onDelete,
}: TaskDetailsModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [important, setImportant] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Reset form when task changes
  const resetForm = () => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setProjectId(task.projectId || "");
      setDueDate(task.dueDate ? parseISO(task.dueDate) : undefined);
      setImportant(task.important);
      setCompleted(task.completed);
    } else {
      setTitle("");
      setDescription("");
      setProjectId("");
      setDueDate(undefined);
      setImportant(false);
      setCompleted(false);
    }
    setError("");
  };

  // Handle task changes
  useEffect(() => {
    resetForm();
  }, [task]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !title.trim()) {
      setError("Title is required");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await onUpdate(task.id, {
        title: title.trim(),
        description: description.trim(),
        projectId: projectId || undefined,
        dueDate: dueDate?.toISOString().split("T")[0],
        important,
        completed,
      });
      onOpenChange(false);
    } catch (err) {
      setError("Failed to update task. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    if (!confirm(`Delete "${task.title}"? This action cannot be undone.`)) return;
    setLoading(true);
    try {
      await onDelete(task.id);
      onOpenChange(false);
    } catch (err) {
      setError("Failed to delete task. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onOpenChange(false);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      return format(parseISO(dateStr), "MMM d, yyyy");
    } catch {
      return dateStr;
    }
  };

  if (!task || !open) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex items-center justify-between">
          <DialogTitle>Task Details</DialogTitle>
          <Button variant="ghost" size="icon" onClick={handleClose} className="h-8 w-8">
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>
        <form onSubmit={handleUpdate} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-medium">
              Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title"
              className="w-full"
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">
              Description
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details..."
              className="w-full min-h-[120px]"
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="project" className="text-sm font-medium">
                Project
              </Label>
              <Select value={projectId} onValueChange={setProjectId} disabled={loading}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a project" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dueDate" className="text-sm font-medium">
                Due Date
              </Label>
              <DatePicker
                value={dueDate}
                onChange={setDueDate}
                disabled={loading}
                placeholder="Select due date"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={important}
                  onChange={(e) => setImportant(e.target.checked)}
                  disabled={loading}
                  className="h-4 w-4 rounded border-zinc-600 text-violet-500 focus:ring-violet-500"
                />
                <span className="flex items-center gap-2 text-sm font-medium">
                  <Flag className="h-4 w-4 text-amber-500" />
                  Important
                </span>
              </Label>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={completed}
                  onChange={(e) => setCompleted(e.target.checked)}
                  disabled={loading}
                  className="h-4 w-4 rounded border-zinc-600 text-green-500 focus:ring-green-500"
                />
                <span className="flex items-center gap-2 text-sm font-medium">
                  <Check className="h-4 w-4 text-green-500" />
                  Completed
                </span>
              </Label>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800 flex items-center justify-between text-sm text-zinc-500">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>Created: {formatDate(task.createdAt)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>Updated: {formatDate(task.updatedAt)}</span>
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-400 bg-red-500/10 p-3 rounded-lg">
              {error}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={loading}
              className="bg-red-500/20 hover:bg-red-500/30 border-red-500/30 text-red-400 hover:text-red-300"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
            <div className="flex gap-2 flex-1 justify-end">
              <Button type="button" variant="outline" onClick={handleClose} disabled={loading}>
                Close
              </Button>
<Button type="submit" disabled={loading || !title.trim()}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
