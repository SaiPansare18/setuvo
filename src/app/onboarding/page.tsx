"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, Ticket, Check, AlertCircle } from "lucide-react";
import { useAuth } from "@/lib/supabase/auth-context";
import { createUserProfileServer } from "@/lib/supabase/queries";

export default function OnboardingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, role, loading } = useAuth();
  const [selectedRole, setSelectedRole] = useState<"organizer" | "sponsor">("organizer");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const redirectTo = searchParams.get("redirectTo") || "/dashboard";

  useEffect(() => {
    if (!loading && user && role) {
      router.replace(redirectTo);
    }
  }, [loading, user, role, router, redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError("No user session. Please sign in again.");
      return;
    }
    setError(null);
    setBusy(true);

    const ok = await createUserProfileServer(user.id, user.fullName || user.email?.split("@")[0] || "User", selectedRole);
    setBusy(false);

    if (!ok) {
      setError("Failed to save your role. Please try again.");
      return;
    }

    setDone(true);
    setTimeout(() => router.replace(redirectTo), 1000);
  };

  if (done) {
    return (
      <main className="flex-1 flex items-center justify-center min-h-[calc(100vh-200px)] px-6">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-ember/40 bg-ember/10 p-8 text-center">
            <Check size={32} className="mx-auto text-ember" />
            <p className="font-display mt-4 text-2xl">All set!</p>
            <p className="mt-2 text-sm text-bone-dim">Your role has been saved. Redirecting…</p>
          </div>
        </div>
      </main>
    );
  }

  if (loading || !user) {
    return (
      <main className="flex-1 flex items-center justify-center min-h-[calc(100vh-200px)] px-6">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-ink-line bg-ink-soft p-8 text-center animate-pulse">
            <div className="w-16 h-16 rounded-full bg-ink mx-auto" />
            <div className="mt-6 h-8 w-3/4 bg-ink mx-auto rounded" />
            <div className="mt-4 h-4 w-1/2 bg-ink mx-auto rounded" />
          </div>
        </div>
      </main>
    );
  }

  if (role) {
    return null;
  }

  return (
    <main className="flex-1 flex items-center justify-center min-h-[calc(100vh-200px)] px-6">
      <Suspense
        fallback={
          <div className="w-full max-w-md animate-pulse rounded-2xl border border-ink-line bg-ink-soft h-96" />
        }
      >
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-ink-line bg-ink-soft p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center">
                <AlertCircle size={24} className="text-amber-500" />
              </div>
              <div>
                <p className="font-display text-xl">Complete your profile</p>
                <p className="text-sm text-bone-dim">Choose how you&apos;ll use SETUVO — this can&apos;t be changed later</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {(
                [
                  { key: "organizer", icon: Ticket, label: "I organize events", desc: "Create events, manage tiers, receive sponsor requests" },
                  { key: "sponsor", icon: Building2, label: "I sponsor events", desc: "Browse events, shortlist favorites, send proposals" },
                ] as const
              ).map(({ key, icon: Icon, label, desc }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedRole(key)}
                  className={`flex flex-col items-center gap-2 rounded-2xl border p-5 transition-colors ${
                    selectedRole === key
                      ? "border-ember bg-ember/10"
                      : "border-ink-line hover:border-bone-dim"
                  }`}
                >
                  <Icon size={22} className={selectedRole === key ? "text-ember" : "text-bone-dim"} />
                  <span className="text-sm font-medium">{label}</span>
                  <span className="text-xs text-bone-dim text-center">{desc}</span>
                </button>
              ))}
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-center text-xs text-rose-400 mb-4">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit}>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full bg-ember py-3.5 font-medium text-ink transition-colors hover:bg-ember-soft disabled:opacity-50"
              >
                {busy ? "Saving…" : "Continue to dashboard"}
              </button>
            </form>

            <p className="mt-4 text-center text-xs text-bone-dim">
              This choice determines your dashboard and permissions. It cannot be changed later.
            </p>
          </div>
        </div>
      </Suspense>
    </main>
  );
}