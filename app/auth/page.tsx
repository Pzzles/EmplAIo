"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { PageTransition } from "@/components/page-transition";
import { useAuth } from "@/components/auth/auth-provider";

export default function AuthPage() {
  const router = useRouter();
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<"user" | "provider">("user");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register({ fullName, email, password, role });
      }

      router.push(role === "provider" ? "/portal/provider" : "/portal/user");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <main className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <p className="text-sm uppercase tracking-wide text-sky-700">Shared Access</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Login for users and service providers</h1>
        <p className="mt-2 text-sm text-slate-600">
          One platform, role-based experience. Users discover and book. Providers deliver services.
        </p>

        <div className="mt-5 inline-flex rounded-xl border border-slate-300 p-1 text-sm">
          <button
            onClick={() => setMode("login")}
            className={`rounded-lg px-3 py-1.5 ${mode === "login" ? "bg-slate-900 text-white" : "text-slate-700"}`}
          >
            Login
          </button>
          <button
            onClick={() => setMode("register")}
            className={`rounded-lg px-3 py-1.5 ${mode === "register" ? "bg-slate-900 text-white" : "text-slate-700"}`}
          >
            Sign up
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          {mode === "register" && (
            <label className="block text-sm text-slate-600">
              Full name
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              />
            </label>
          )}
          <label className="block text-sm text-slate-600">
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            />
          </label>
          <label className="block text-sm text-slate-600">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            />
          </label>

          {mode === "register" && (
            <label className="block text-sm text-slate-600">
              Account type
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "user" | "provider")}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <option value="user">User</option>
                <option value="provider">Service Provider</option>
              </select>
            </label>
          )}

          {error && <p className="text-sm text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {submitting ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
          </button>
        </form>

        <p className="mt-4 rounded-xl bg-slate-100 p-3 text-xs text-slate-600">
          Demo seed accounts: user@example.com / lumina-user, servicer@example.com / lumina-servicer
        </p>
      </main>
    </PageTransition>
  );
}
