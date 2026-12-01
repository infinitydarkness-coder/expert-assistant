
"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  Task,
  TaskPriority,
  TaskStatus,
} from "@/types/workspace";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] =
    useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] =
    useState<TaskPriority | "all">("all");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadTasks() {
    try {
      const data = await apiFetch<Task[]>("/api/tasks");
      setTasks(data);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "Please sign in at /auth to manage your tasks."
          : "Could not load tasks from backend."
      );
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);

    try {
      const created = await apiFetch<Task>("/api/tasks", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          priority,
          status: "todo",
          due_date: dueDate || null,
        }),
      });

      setTasks((prev) => [created, ...prev]);
      setTitle("");
      setDueDate("");
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create task."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleStatus(task: Task) {
    const nextStatus: TaskStatus =
      task.status === "todo"
        ? "in_progress"
        : task.status === "in_progress"
          ? "done"
          : "todo";

    try {
      const updated = await apiFetch<Task>(
        `/api/tasks/${task.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? updated : t))
      );
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update task."
      );
    }
  }

  async function deleteTask(id: string) {
    try {
      await apiFetch<void>(`/api/tasks/${id}`, {
        method: "DELETE",
      });

      setTasks((prev) => prev.filter((t) => t.id !== id));
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete task."
      );
    }
  }

  const filteredTasks = tasks.filter(
    (task) => filter === "all" || task.priority === filter
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tasks</h1>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Add a Task
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={handleCreate}
            className="flex flex-col sm:flex-row gap-3"
          >
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              required
            />

            <select
              aria-label="Task priority"
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as TaskPriority)
              }
              className="h-9 rounded-md border px-3 text-sm bg-white"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            <Input
              aria-label="Due date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Add Task"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <span className="text-sm font-medium">
          Filter by priority:
        </span>

        <select
          aria-label="Filter by priority"
          value={filter}
          onChange={(e) =>
            setFilter(
              e.target.value as TaskPriority | "all"
            )
          }
          className="h-9 rounded-md border px-3 text-sm bg-white"
        >
          <option value="all">All</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <div className="space-y-2">
        {filteredTasks.length === 0 && (
          <p className="text-sm text-slate-500">
            No tasks to display.
          </p>
        )}

        {filteredTasks.map((task) => (
          <Card key={task.id}>
            <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={
                    task.status === "done"
                      ? "line-through text-slate-400"
                      : "font-medium"
                  }
                >
                  {task.title}
                </span>

                <Badge variant="secondary">
                  {task.priority}
                </Badge>

                {task.due_date && (
                  <span className="text-xs text-slate-500">
                    Due: {task.due_date}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleStatus(task)}
                >
                  {task.status.replace("_", " ")}
                </Button>

                <Button
                  aria-label="Delete task"
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteTask(task.id)}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
