"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Building2, Ticket, Check, Mail } from "lucide-react";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import SmoothScroll from "@/components/animations/SmoothScroll";
import { getSupabaseClient } from "@/lib/supabase/client";
import { createUserProfile } from "@/lib/supabase/queries";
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
  const { role: dbRole } = useAuth();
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

  const signInWithGoogle = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim() && mode === "signup") next.name = "Required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      next.email = "Enter a valid email.";
    if (password.length < 8) next.password = "At least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const supabase = getSupabaseClient();
    if (!supabase) {
      // Demonstration mode — no credentials, so simulate success locally.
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
        options: { data: { full_name: name, role } },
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
      await createUserProfile(createdUserId, name, role);
    }

    setDone(true);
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
            ? "In the live build, Supabase sends a confirmation email before your account activates."
            : "Redirecting to your dashboard would happen here."}
        </p>
        <button
          onClick={() =>
            router.push(`/dashboard/${dbRole ?? (role === "organizer" ? "organizer" : "sponsor")}`)
          }
          className="mt-6 rounded-full bg-ember px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-ember-soft"
        >
          Continue to {dbRole ?? role} dashboard
        </button>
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

      <button
        type="button"
        onClick={signInWithGoogle}
        disabled={busy}
        className="mt-4 flex w-full items-center justify-center gap-3 rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm font-medium text-bone transition-colors hover:border-bone-dim disabled:opacity-50"
      >
        {/* Google G logo */}
        <svg className="h-5 w-5" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
          />
        </svg>
        {mode === "signup" ? "Sign up with Google" : "Sign in with Google"}
      </button>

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
              { key: "organizer", icon: Ticket, label: "I organize events" },
              { key: "sponsor", icon: Building2, label: "I sponsor events" },
            ] as const
          ).map((r) => (
            <button
              key={r.key}
              onClick={() => setRole(r.key)}
              className={`flex flex-col items-center gap-2 rounded-2xl border p-5 transition-colors ${
                role === r.key
                  ? "border-ember bg-ember/10"
                  : "border-ink-line hover:border-bone-dim"
              }`}
            >
              <r.icon size={22} className={role === r.key ? "text-ember" : "text-bone-dim"} />
              <span className="text-sm">{r.label}</span>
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
        <p className="text-center text-xs text-bone-dim">
          Demo mode — connects to Supabase when credentials are set in .env
        </p>
      </form>
    </div>
  );
}
