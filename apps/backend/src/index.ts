import cors from "cors";
import "dotenv/config";
import express from "express";
import type { Task, Project } from "@todo/types";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json());

// In-memory storage (replace with database later)
let tasks: Task[] = [
  {
    id: "1",
    title: "Complete project proposal",
    description: "Write and submit the Q3 project proposal",
    completed: false,
    projectId: "1",
    dueDate: "2026-08-10",
    important: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Team meeting preparation",
    description: "Prepare slides for weekly team sync",
    completed: true,
    projectId: "1",
    dueDate: "2026-08-08",
    important: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Buy groceries",
    description: "Milk, eggs, bread, fruits",
    completed: false,
    projectId: "2",
    dueDate: "2026-08-09",
    important: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let projects: Project[] = [
  { id: "1", name: "Work", color: "#3B82F6" },
  { id: "2", name: "Personal", color: "#22C55E" },
  { id: "3", name: "Study", color: "#EC4899" },
  { id: "4", name: "Shopping", color: "#EAB308" },
];

// Generate unique ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// Health check
app.get("/health", (_request, response) => {
  response.json({
    service: "Todo",
    status: "healthy"
  });
});

// GET /api/tasks - Get all tasks with optional filters
app.get("/api/tasks", (request, response) => {
  const { projectId, completed, important, view } = request.query;
  
  let filteredTasks = [...tasks];
  
  if (projectId) {
    filteredTasks = filteredTasks.filter(t => t.projectId === projectId);
  }
  
  if (completed !== undefined) {
    filteredTasks = filteredTasks.filter(t => t.completed === (completed === "true"));
  }
  
  if (important !== undefined) {
    filteredTasks = filteredTasks.filter(t => t.important === (important === "true"));
  }
  
  // View filters: today, upcoming, all
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  
  if (view === "today") {
    filteredTasks = filteredTasks.filter(t => t.dueDate === today);
  } else if (view === "upcoming") {
    filteredTasks = filteredTasks.filter(t => t.dueDate && t.dueDate > today && !t.completed);
  } else if (view === "completed") {
    filteredTasks = filteredTasks.filter(t => t.completed);
  } else if (view === "important") {
    filteredTasks = filteredTasks.filter(t => t.important);
  }
  
  // Sort: incomplete first, then by due date, then by creation date
  filteredTasks.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
  
  response.json(filteredTasks);
});

// GET /api/tasks/:id - Get single task
app.get("/api/tasks/:id", (request, response) => {
  const task = tasks.find(t => t.id === request.params.id);
  if (!task) {
    return response.status(404).json({ error: "Task not found" });
  }
  response.json(task);
});

// POST /api/tasks - Create new task
app.post("/api/tasks", (request, response) => {
  const { title, description, projectId, dueDate, important } = request.body;
  
  if (!title) {
    return response.status(400).json({ error: "Title is required" });
  }
  
  const newTask: Task = {
    id: generateId(),
    title,
    description: description || "",
    completed: false,
    projectId,
    dueDate,
    important: important || false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  tasks.push(newTask);
  response.status(201).json(newTask);
});

// PUT /api/tasks/:id - Update task
app.put("/api/tasks/:id", (request, response) => {
  const index = tasks.findIndex(t => t.id === request.params.id);
  if (index === -1) {
    return response.status(404).json({ error: "Task not found" });
  }
  
  const { title, description, completed, projectId, dueDate, important } = request.body;
  
  tasks[index] = {
    ...tasks[index],
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    ...(completed !== undefined && { completed }),
    ...(projectId !== undefined && { projectId }),
    ...(dueDate !== undefined && { dueDate }),
    ...(important !== undefined && { important }),
    updatedAt: new Date().toISOString(),
  };
  
  response.json(tasks[index]);
});

// DELETE /api/tasks/:id - Delete task
app.delete("/api/tasks/:id", (request, response) => {
  const index = tasks.findIndex(t => t.id === request.params.id);
  if (index === -1) {
    return response.status(404).json({ error: "Task not found" });
  }
  
  tasks.splice(index, 1);
  response.status(204).send();
});

// GET /api/projects - Get all projects
app.get("/api/projects", (_request, response) => {
  response.json(projects);
});

// POST /api/projects - Create new project
app.post("/api/projects", (request, response) => {
  const { name, color } = request.body;
  
  if (!name) {
    return response.status(400).json({ error: "Name is required" });
  }
  
  const newProject: Project = {
    id: generateId(),
    name,
    color: color || "#6366F1",
  };
  
  projects.push(newProject);
  response.status(201).json(newProject);
});

// PUT /api/projects/:id - Update project
app.put("/api/projects/:id", (request, response) => {
  const index = projects.findIndex(p => p.id === request.params.id);
  if (index === -1) {
    return response.status(404).json({ error: "Project not found" });
  }
  
  const { name, color } = request.body;
  
  projects[index] = {
    ...projects[index],
    ...(name !== undefined && { name }),
    ...(color !== undefined && { color }),
  };
  
  response.json(projects[index]);
});

// DELETE /api/projects/:id - Delete project
app.delete("/api/projects/:id", (request, response) => {
  const index = projects.findIndex(p => p.id === request.params.id);
  if (index === -1) {
    return response.status(404).json({ error: "Project not found" });
  }
  
  // Also delete associated tasks
  tasks = tasks.filter(t => t.projectId !== request.params.id);
  projects.splice(index, 1);
  response.status(204).send();
});

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});