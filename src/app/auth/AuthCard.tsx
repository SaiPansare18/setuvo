"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Building2, Ticket, Check, Mail, Lock } from "lucide-react";
import { getBrowserClient } from "@/lib/supabase/client";
import { createUserProfileServer } from "@/lib/supabase/queries";
import { useAuth } from "@/lib/supabase/auth-context";
import type { AuthMode } from "@/types";

function SignedInRedirect() {
  const { user, role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user && role) {
      router.replace(`/dashboard/${role}`);
    }
  }, [loading, user, role, router]);

  if (loading || !user || !role) return null;
  return (
    <div className="rounded-2xl border border-ink-line bg-ink-soft p-8 text-center">
      <p className="font-display text-ember">Already signed in…</p>
      <p className="mt-2 text-sm text-bone-dim">Taking you to your dashboard.</p>
    </div>
  );
}

export default function AuthCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { role: dbRole, user, loading: authLoading } = useAuth();
  const [mode, setMode] = useState<AuthMode>(
    searchParams.get("mode") === "signup" ? "signup" : "signin"
  );
  const [role, setRole] = useState<"organizer" | "sponsor">("organizer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim() && mode === "signup") next.name = "Required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      next.email = "Enter a valid email.";
    if (password.length < 8) next.password = "At least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const supabase = getBrowserClient();
    if (!supabase) {
      // Demo mode — no credentials, so simulate success locally.
      setBusy(true);
      window.setTimeout(() => {
        setBusy(false);
        setDone(true);
      }, 600);
      return;
    }

    setBusy(true);
    let authError: string | null = null;
    let createdUserId: string | null = null;
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      });
      if (error) authError = error.message;
      if (data?.user) {
        createdUserId = data.user.id;
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        authError = error.message;
      } else if (!data.session) {
        authError = "Could not start session. Check your credentials.";
      }
    }
    setBusy(false);

    if (authError) {
      setErrors({ form: authError });
      return;
    }

    if (mode === "signup" && createdUserId) {
      // Check if user already has a role in profiles
      const profileRole = dbRole;
      if (profileRole) {
        // User already has a role, go to dashboard
        setDone(true);
      } else {
        // No role yet (likely Google OAuth user or new email/password user)
        // Create profile with selected role
        const ok = await createUserProfileServer(createdUserId, name, role);
        if (ok) {
          setDone(true);
        } else {
          setErrors({ form: "Failed to create profile. Please try again." });
        }
      }
    } else if (mode === "signin") {
      // Sign in - check if user has a role
      if (dbRole) {
        setDone(true);
      } else {
        // No role yet, redirect to onboarding
        router.push(`/onboarding?redirectTo=${encodeURIComponent("/dashboard")}`);
      }
    }
  };

  if (done) {
    return (
      <div className="rounded-2xl border border-ember/40 bg-ember/10 p-8 text-center">
        <Check size={32} className="mx-auto text-ember" />
        <p className="font-display mt-4 text-2xl">
          {mode === "signup" ? "Account created." : "Signed in."}
        </p>
        <p className="mt-2 text-sm text-bone-dim">
          {mode === "signup"
            ? "Please check your email and verify your account to get started."
            : "Redirecting to your dashboard…"}
        </p>
        {mode === "signup" && !dbRole && (
          <button
            onClick={() => router.push(`/onboarding?redirectTo=${encodeURIComponent("/dashboard")}`)}
            className="mt-6 rounded-full bg-ember px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-ember-soft"
          >
            Continue to onboarding
          </button>
        )}
        {mode === "signup" && dbRole && (
          <button
            onClick={() => router.push(`/dashboard/${dbRole}`)}
            className="mt-6 rounded-full bg-ember px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-ember-soft"
          >
            Continue to {dbRole} dashboard
          </button>
        )}
        {mode === "signin" && dbRole && (
          <button
            onClick={() => router.push(`/dashboard/${dbRole}`)}
            className="mt-6 rounded-full bg-ember px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-ember-soft"
          >
            Continue to {dbRole} dashboard
          </button>
        )}
      </div>
    );
  }

  const field =
    "mt-1.5 w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none placeholder:text-bone-dim/60 focus:border-ember";
  const label = "text-xs uppercase tracking-widest text-bone-dim";
  const err = "mt-1 text-xs text-rose-400";

  return (
    <div className="rounded-2xl border border-ink-line bg-ink-soft p-8">
      <div className="grid grid-cols-2 gap-1 rounded-full border border-ink-line p-1">
        {(["signin", "signup"] as AuthMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`rounded-full py-2.5 text-sm font-medium transition-colors ${
              mode === m ? "bg-ember text-ink" : "text-bone-dim hover:text-bone"
            }`}
          >
            {m === "signin" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      <div className="relative mt-6">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-ink-line" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-ink-soft px-2 text-bone-dim">or continue with email</span>
        </div>
      </div>

      {mode === "signup" && (
        <div className="mt-6 grid grid-cols-2 gap-3">
          {(
            [
              { key: "organizer", icon: Ticket, label: "I organize events", desc: "Create events, manage tiers" },
              { key: "sponsor", icon: Building2, label: "I sponsor events", desc: "Browse events, send proposals" },
            ] as const
          ).map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setRole(r.key)}
              className={`flex flex-col items-center gap-2 rounded-2xl border p-5 transition-colors ${
                role === r.key
                  ? "border-ember bg-ember/10"
                  : "border-ink-line hover:border-bone-dim"
              }`}
            >
              <r.icon size={22} className={role === r.key ? "text-ember" : "text-bone-dim"} />
              <span className="text-sm font-medium">{r.label}</span>
              <span className="text-xs text-bone-dim">{r.desc}</span>
            </button>
          ))}
        </div>
      )}

      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        {mode === "signup" && (
          <div>
            <label htmlFor="aName" className={label}>Full name</label>
            <input id="aName" className={field} value={name}
              onChange={(e) => setName(e.target.value)} />
            {errors.name && <p className={err}>{errors.name}</p>}
          </div>
        )}
        <div>
          <label htmlFor="aEmail" className={label}>Email</label>
          <input id="aEmail" type="email" className={field} value={email}
            onChange={(e) => setEmail(e.target.value)} />
          {errors.email && <p className={err}>{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="aPass" className={label}>Password</label>
          <input id="aPass" type="password" className={field} value={password}
            onChange={(e) => setPassword(e.target.value)} />
          {errors.password && <p className={err}>{errors.password}</p>}
        </div>
        {errors.form && (
          <p className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-center text-xs text-rose-400">
            {errors.form}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-ember py-3.5 font-medium text-ink transition-colors hover:bg-ember-soft disabled:opacity-50"
        >
          {busy ? "Working…" : mode === "signin" ? "Sign in" : "Create account"}
        </button>
        {mode === "signin" && (
          <p className="text-center text-xs text-bone-dim">
            <Link href="/auth/reset-password" className="text-ember hover:underline">
              Forgot password?
            </Link>
          </p>
        )}
        <p className="text-center text-xs text-bone-dim">
          Demo mode — connects to Supabase when credentials are set in .env
        </p>
      </form>
    </div>
  );
}