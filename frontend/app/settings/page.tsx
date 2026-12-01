
"use client";

import { useEffect, useState } from "react";
import { Settings, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import type {
  WorkspacePreferences,
  TaskPriority,
} from "@/types/workspace";

export default function SettingsPage() {
  const [preferences, setPreferences] =
    useState<WorkspacePreferences>({
      theme: "system",
      compact_mode: false,
      default_task_priority: "medium",
      daily_digest_enabled: true,
    });

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadPreferences() {
    try {
      const data = await apiFetch<WorkspacePreferences>(
        "/api/preferences"
      );

      setPreferences(data);
      setError(null);
    } catch {
      setError("Could not load preferences from backend.");
    }
  }

  useEffect(() => {
    loadPreferences();
  }, []);

  async function savePreferences(e: React.FormEvent) {
    e.preventDefault();

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const updated = await apiFetch<WorkspacePreferences>(
        "/api/preferences",
        {
          method: "PATCH",
          body: JSON.stringify(preferences),
        }
      );

      setPreferences(updated);
      setSuccess("Preferences saved successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save preferences."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="h-6 w-6 text-blue-600" />
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
          {error}
        </p>
      )}

      {success && (
        <p className="text-sm text-green-600 bg-green-50 p-3 rounded-lg border border-green-200">
          {success}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Workspace Preferences</CardTitle>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={savePreferences}
            className="space-y-6"
          >
            <div className="space-y-2">
              <label
                htmlFor="theme"
                className="text-sm font-medium"
              >
                Appearance Theme
              </label>

              <select
                id="theme"
                value={preferences.theme}
                onChange={(e) =>
                  setPreferences((prev) => ({
                    ...prev,
                    theme: e.target.value as WorkspacePreferences["theme"],
                  }))
                }
                className="w-full h-10 rounded-md border px-3 text-sm bg-white"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System</option>
              </select>

              <p className="text-xs text-slate-500">
                Choose your preferred workspace appearance.
              </p>
            </div>

            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <label
                  htmlFor="compact-mode"
                  className="text-sm font-medium"
                >
                  Compact Mode
                </label>

                <p className="text-xs text-slate-500">
                  Reduce spacing in the workspace.
                </p>
              </div>

              <input
                id="compact-mode"
                type="checkbox"
                checked={preferences.compact_mode}
                onChange={(e) =>
                  setPreferences((prev) => ({
                    ...prev,
                    compact_mode: e.target.checked,
                  }))
                }
                className="h-5 w-5 accent-blue-600"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="task-priority"
                className="text-sm font-medium"
              >
                Default Task Priority
              </label>

              <select
                id="task-priority"
                value={preferences.default_task_priority}
                onChange={(e) =>
                  setPreferences((prev) => ({
                    ...prev,
                    default_task_priority:
                      e.target.value as TaskPriority,
                  }))
                }
                className="w-full h-10 rounded-md border px-3 text-sm bg-white"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <label
                  htmlFor="daily-digest"
                  className="text-sm font-medium"
                >
                  Daily Digest
                </label>

                <p className="text-xs text-slate-500">
                  Enable daily workspace summaries.
                </p>
              </div>

              <input
                id="daily-digest"
                type="checkbox"
                checked={preferences.daily_digest_enabled}
                onChange={(e) =>
                  setPreferences((prev) => ({
                    ...prev,
                    daily_digest_enabled: e.target.checked,
                  }))
                }
                className="h-5 w-5 accent-blue-600"
              />
            </div>

            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : "Save Preferences"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
