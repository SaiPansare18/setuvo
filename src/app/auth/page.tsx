"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Building2, Ticket, Check } from "lucide-react";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import SmoothScroll from "@/components/animations/SmoothScroll";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { AuthMode } from "@/types";

function AuthCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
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
    if (mode === "signup") {
      await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name, role } },
      });
    } else {
      await supabase.auth.signInWithPassword({ email, password });
    }
    setBusy(false);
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
          onClick={() => router.push(role === "organizer" ? "/organizer" : "/sponsor")}
          className="mt-6 rounded-full bg-ember px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-ember-soft"
        >
          Continue to {role === "organizer" ? "organizer" : "sponsor"} area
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

export default function AuthPage() {
  return (
    <>
      <SmoothScroll />
      <Navbar />
      <main className="flex-1 pt-32">
        <div className="mx-auto max-w-md px-6 pb-24">
          <p className="font-display text-center text-4xl">
            Welcome to SETUVO
          </p>
          <p className="mt-3 text-center text-sm text-bone-dim">
            One account, both sides of the platform. Organizers list events;
            sponsors back them.
          </p>
          <div className="mt-10">
            <Suspense
              fallback={
                <div className="h-96 animate-pulse rounded-2xl border border-ink-line bg-ink-soft" />
              }
            >
              <AuthCard />
            </Suspense>
          </div>
          <p className="mt-6 text-center text-sm text-bone-dim">
            Just browsing?{" "}
            <Link href="/events" className="text-ember hover:underline">
              Explore events instead
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
