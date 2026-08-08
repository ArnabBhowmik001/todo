"use client";

import { useState } from "react";
import { CheckCircle2, Calendar, Star, MoreHorizontal, Trash2, Edit2 } from "lucide-react";
import { format, isToday, isTomorrow, isPast, parseISO } from "date-fns";
import { Task } from "@todo/types";
import { Button } from "../ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Separator } from "../ui/separator";

interface TaskItemProps {
  task: Task;
  onToggleComplete: (id: string, completed: boolean) => Promise<void>;
  onToggleImportant: (id: string, important: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onEdit: (task: Task) => void;
}

function TaskItem({ task, onToggleComplete, onToggleImportant, onDelete, onEdit }: TaskItemProps) {
  const [hovered, setHovered] = useState(false);

  const getDueDateText = (dateStr?: string) => {
    if (!dateStr) return null;
    const date = parseISO(dateStr);
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow";
    if (isPast(date)) return `Overdue (${format(date, "MMM d")})`;
    return format(date, "MMM d");
  };

  const dueDate = getDueDateText(task.dueDate);
  const isOverdue = dueDate?.startsWith("Overdue");

  return (
    <div
      className={`group flex items-center gap-3 p-3 rounded-lg transition-colors ${
        task.completed ? "opacity-60 bg-zinc-800/50" : "bg-zinc-800/50 hover:bg-zinc-800"
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 rounded-full text-zinc-400 hover:text-violet-400 hover:bg-violet-400/10"
        onClick={() => onToggleComplete(task.id, !task.completed)}
        aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
      >
        <CheckCircle2
          className={`h-5 w-5 transition-all ${
            task.completed ? "text-violet-400 fill-current" : "text-zinc-400"
          }`}
        />
      </Button>

      <div className="flex-1 min-w-0">
        <p
          className={`truncate font-medium ${
            task.completed ? "line-through text-zinc-500" : "text-zinc-100"
          }`}
        >
          {task.title}
        </p>
        {task.description && (
          <p className="truncate text-sm text-zinc-500 mt-0.5">{task.description}</p>
        )}
        {dueDate && (
          <div className="flex items-center gap-1.5 mt-1.5">
            <Calendar className="h-3.5 w-3.5" />
            <span
              className={`text-xs ${
                isOverdue ? "text-red-400" : task.completed ? "text-zinc-500" : "text-zinc-400"
              }`}
            >
              {dueDate}
            </span>
          </div>
        )}
      </div>

      {task.important && (
        <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" aria-label="Important" />
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={`h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity ${
              hovered ? "opacity-100" : ""
            }`}
            aria-label="More options"
          >
            <MoreHorizontal className="h-4 w-4 text-zinc-400" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="bg-zinc-900 border-zinc-800">
          <DropdownMenuItem onClick={() => onEdit(task)}>
            <Edit2 className="mr-2 h-4 w-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onToggleImportant(task.id, !task.important)}
            className="flex items-center gap-2"
          >
            <Star
              className={`mr-2 h-4 w-4 ${task.important ? "fill-yellow-400 text-yellow-400" : ""}`}
            />
            {task.important ? "Remove from important" : "Mark as important"}
          </DropdownMenuItem>
          <Separator />
          <DropdownMenuItem
            onClick={() => onDelete(task.id)}
            className="text-red-400 focus:text-red-300"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

interface TaskListProps {
  tasks: Task[];
  onToggleComplete: (id: string, completed: boolean) => Promise<void>;
  onToggleImportant: (id: string, important: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onEdit: (task: Task) => void;
  emptyMessage?: string;
  loading?: boolean;
}

export function TaskList({ 
  tasks, 
  onToggleComplete, 
  onToggleImportant, 
  onDelete, 
  onEdit,
  emptyMessage = "No tasks yet. Create one to get started!",
  loading = false
}: TaskListProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-14 bg-zinc-800/50 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center text-zinc-500 px-6">
        <svg className="h-12 w-12 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
        <p className="text-lg font-medium text-zinc-400">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggleComplete={onToggleComplete}
          onToggleImportant={onToggleImportant}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}