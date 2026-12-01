
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { User } from "@/types/workspace";

export default function AuthPage() {
  const router = useRouter();

  const [register, setRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      await apiFetch<User>(
        register
          ? "/api/auth/register"
          : "/api/auth/login",
        {
          method: "POST",
          body: JSON.stringify(
            register
              ? {
                  full_name: fullName,
                  email,
                  password,
                }
              : { email, password }
          ),
        }
      );

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Authentication failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    setLoading(true);
    setError("");

    try {
      await apiFetch("/api/auth/logout", {
        method: "POST",
      });

      setPassword("");
      router.push("/");
      router.refresh();
    } catch {
      setError("Logout failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto mt-12">
      <Card>
        <CardHeader className="text-center">
          <Sparkles className="h-8 w-8 text-blue-600 mx-auto mb-3" />

          <CardTitle className="text-2xl">
            {register ? "Create Account" : "Welcome Back"}
          </CardTitle>

          <p className="text-sm text-slate-500">
            Expert Assistant Workspace
          </p>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                {error}
              </p>
            )}

            {register && (
              <Input
                placeholder="Full name"
                aria-label="Full name"
                value={fullName}
                onChange={(e) =>
                  setFullName(e.target.value)
                }
                required
              />
            )}

            <Input
              type="email"
              placeholder="Email address"
              aria-label="Email address"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              type="password"
              placeholder="Password"
              aria-label="Password"
              autoComplete={
                register ? "new-password" : "current-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={register ? 8 : 1}
              required
            />

            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : register
                  ? "Register"
                  : "Login"}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={loading}
              onClick={() => {
                setRegister(!register);
                setError("");
              }}
            >
              {register
                ? "Already have an account? Login"
                : "Create a new account"}
            </Button>

            <Button
              type="button"
              variant="ghost"
              className="w-full"
              disabled={loading}
              onClick={logout}
            >
              Logout
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
