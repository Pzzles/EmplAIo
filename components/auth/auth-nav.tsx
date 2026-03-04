"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";

export function AuthNav() {
  const { user, logout, loading } = useAuth();

  if (loading) {
    return <div className="text-xs text-slate-500">Loading session...</div>;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href="/providers" className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700">
        Providers
      </Link>
      {user?.role === "provider" && (
        <Link href="/portal/provider" className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700">
          Provider Portal
        </Link>
      )}
      {user?.role === "user" && (
        <Link href="/portal/user" className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700">
          User Portal
        </Link>
      )}
      {!user && (
        <Link href="/auth" className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white">
          Login / Signup
        </Link>
      )}
      {user && (
        <>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-700">
            {user.fullName} ({user.role})
          </span>
          <button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700">
            Logout
          </button>
        </>
      )}
    </div>
  );
}
