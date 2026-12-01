
"use client";

import { useRef, useState } from "react";
import {
  Sparkles,
  Send,
  Paperclip,
  Bot,
  User,
  X,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I am your Expert Assistant. How can I help you today?",
    },
  ]);

  const [input, setInput] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();

    if ((!input.trim() && !attachment) || loading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content:
        input.trim() +
        (attachment ? `\nAttached: ${attachment.name}` : ""),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setAttachment(null);
    setError(null);
    setLoading(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    try {
      // Day 1 demonstration only.
      // Gemini API integration will be added on Day 2.

      await new Promise((resolve) => setTimeout(resolve, 1000));

      const reply: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          "Your message has been received! AI-powered responses, document retrieval and tool calling will be connected on Day 2.",
      };

      setMessages((prev) => [...prev, reply]);
    } catch {
      setError("Could not process your message.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Sparkles className="h-6 w-6 text-blue-600" />
        <h1 className="text-2xl font-bold">AI Assistant</h1>
      </div>

      <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
        <h2 className="font-semibold text-blue-800">
          Ready for Day 2
        </h2>

        <p className="text-sm text-blue-700 mt-1">
          Gemini AI, RAG document retrieval and tool calling
          will be integrated in the next workshop session.
        </p>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="min-h-[350px] max-h-[500px] overflow-y-auto space-y-4 p-2">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="h-9 w-9 shrink-0 rounded-full bg-blue-100 flex items-center justify-center">
                    <Bot className="h-5 w-5 text-blue-600" />
                  </div>
                )}

                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap break-words ${
                    message.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-900"
                  }`}
                >
                  {message.content}
                </div>

                {message.role === "user" && (
                  <div className="h-9 w-9 shrink-0 rounded-full bg-slate-200 flex items-center justify-center">
                    <User className="h-5 w-5" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Assistant is thinking...
              </div>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-600 p-2">
              {error}
            </p>
          )}

          <form
            onSubmit={handleSend}
            className="border-t pt-4 space-y-3"
          >
            {attachment && (
              <div className="flex items-center gap-2 rounded-lg bg-slate-100 p-3 text-sm">
                <Paperclip className="h-4 w-4" />

                <span className="flex-1 truncate">
                  {attachment.name}
                </span>

                <button
                  type="button"
                  aria-label="Remove attachment"
                  onClick={() => {
                    setAttachment(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your Expert Assistant..."
              rows={3}
            />

            <div className="flex items-center justify-between">
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.txt,.docx,.md"
                onChange={(e) =>
                  setAttachment(e.target.files?.[0] ?? null)
                }
              />

              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                <Paperclip className="h-4 w-4 mr-2" />
                Attach File
              </Button>

              <Button
                type="submit"
                disabled={
                  loading || (!input.trim() && !attachment)
                }
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Send className="h-4 w-4 mr-2" />
                )}

                {loading ? "Sending..." : "Send"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
