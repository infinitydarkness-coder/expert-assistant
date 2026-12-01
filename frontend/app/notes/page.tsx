
"use client";

import { useEffect, useState } from "react";
import { Pencil, Trash2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";
import type { Note } from "@/types/workspace";

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadNotes() {
    try {
      const data = await apiFetch<Note[]>("/api/notes");
      setNotes(data);
      setError(null);
    } catch {
      setError("Could not load notes from backend.");
    }
  }

  useEffect(() => {
    loadNotes();
  }, []);

  function resetForm() {
    setTitle("");
    setContent("");
    setTags("");
    setEditingId(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!title.trim() || !content.trim()) return;

    setSubmitting(true);

    const payload = {
      title: title.trim(),
      content: content.trim(),
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        const updated = await apiFetch<Note>(
          `/api/notes/${editingId}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );

        setNotes((prev) =>
          prev.map((note) =>
            note.id === editingId ? updated : note
          )
        );
      } else {
        const created = await apiFetch<Note>("/api/notes", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setNotes((prev) => [created, ...prev]);
      }

      resetForm();
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save note."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function editNote(note: Note) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setTags(note.tags.join(", "));
  }

  async function deleteNote(id: string) {
    try {
      await apiFetch<void>(`/api/notes/${id}`, {
        method: "DELETE",
      });

      setNotes((prev) =>
        prev.filter((note) => note.id !== id)
      );

      if (editingId === id) resetForm();

      setError(null);
    } catch {
      setError("Failed to delete note.");
    }
  }

  const filteredNotes = notes.filter((note) => {
    const query = search.toLowerCase();

    return (
      note.title.toLowerCase().includes(query) ||
      note.content.toLowerCase().includes(query) ||
      note.tags.some((tag) =>
        tag.toLowerCase().includes(query)
      )
    );
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Notes</h1>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {editingId ? "Edit Note" : "Create a Note"}
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={handleSubmit}
            className="space-y-3"
          >
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title"
              required
            />

            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your note here..."
              rows={6}
              required
            />

            <Input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Tags (e.g. college, coding, important)"
            />

            <div className="flex gap-2">
              <Button type="submit" disabled={submitting}>
                {submitting
                  ? "Saving..."
                  : editingId
                    ? "Update Note"
                    : "Save Note"}
              </Button>

              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2">
        <Search className="h-5 w-5 text-slate-500" />

        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredNotes.length === 0 && (
          <p className="text-sm text-slate-500">
            No notes to display.
          </p>
        )}

        {filteredNotes.map((note) => (
          <Card key={note.id}>
            <CardHeader>
              <CardTitle>{note.title}</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              <p className="text-sm whitespace-pre-wrap break-words">
                {note.content}
              </p>

              <div className="flex flex-wrap gap-2">
                {note.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  aria-label="Edit note"
                  variant="outline"
                  size="icon"
                  onClick={() => editNote(note)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>

                <Button
                  aria-label="Delete note"
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteNote(note.id)}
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
