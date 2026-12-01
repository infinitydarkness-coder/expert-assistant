
"use client";

import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import type { CalendarEvent } from "@/types/workspace";

export default function EventsPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadEvents() {
    try {
      const data = await apiFetch<CalendarEvent[]>("/api/events");
      setEvents(data);
      setError(null);
    } catch {
      setError("Could not load events from backend.");
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();

    if (!title.trim() || !startsAt) return;

    setSubmitting(true);

    try {
      const created = await apiFetch<CalendarEvent>(
        "/api/events",
        {
          method: "POST",
          body: JSON.stringify({
            title: title.trim(),
            starts_at: new Date(startsAt).toISOString(),
            location: location.trim() || null,
          }),
        }
      );

      setEvents((prev) => [...prev, created]);

      setTitle("");
      setStartsAt("");
      setLocation("");
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create event."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteEvent(id: string) {
    try {
      await apiFetch<void>(`/api/events/${id}`, {
        method: "DELETE",
      });

      setEvents((prev) =>
        prev.filter((event) => event.id !== id)
      );

      setError(null);
    } catch {
      setError("Failed to delete event.");
    }
  }

  const upcomingEvents = [...events]
    .filter(
      (event) =>
        new Date(event.starts_at).getTime() >= Date.now()
    )
    .sort(
      (a, b) =>
        new Date(a.starts_at).getTime() -
        new Date(b.starts_at).getTime()
    );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">
        Calendar & Events
      </h1>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Add an Event
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={handleCreate}
            className="space-y-3"
          >
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event title"
              required
            />

            <Input
              aria-label="Event date and time"
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              required
            />

            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (optional)"
            />

            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Add Event"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <h2 className="text-lg font-semibold">
        Upcoming Events
      </h2>

      <div className="space-y-3">
        {upcomingEvents.length === 0 && (
          <p className="text-sm text-slate-500">
            No upcoming events.
          </p>
        )}

        {upcomingEvents.map((event) => (
          <Card key={event.id}>
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <div className="space-y-2">
                <h3 className="font-semibold">
                  {event.title}
                </h3>

                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <CalendarDays className="h-4 w-4" />
                  {new Date(event.starts_at).toLocaleString()}
                </div>

                {event.location && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <MapPin className="h-4 w-4" />
                    {event.location}
                  </div>
                )}
              </div>

              <Button
                aria-label="Delete event"
                variant="ghost"
                size="icon"
                onClick={() => deleteEvent(event.id)}
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
