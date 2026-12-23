"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/supabase/auth-context";

export default function OnboardingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading } = useAuth();
  const [selectedRole, setSelectedRole] = useState<"organizer" | "sponsor">("organizer");
  const userEmail = user?.email || "";
  const redirectTo = searchParams.get("redirectTo") || "/dashboard";

  useEffect(() => {
    if (!loading && user) {
      router.replace(redirectTo);
    }
  }, [loading, user, router, redirectTo]);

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

  if (user) {
    return null;
  }

  return (
    <main className="flex-1 flex items-center justify-center min-h-[calc(100vh-200px)] px-6">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-ink-line bg-ink-soft p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-ember/10 flex items-center justify-center">
              <span className="text-ember text-lg">📋</span>
            </div>
            <div>
              <p className="font-display text-xl">Tell us about yourself</p>
              <p className="text-sm text-bone-dim">This determines your dashboard and permissions</p>
            </div>
          </div>

          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-bone-dim mb-2">
                {userEmail}
              </label>
              <p className="text-xs text-bone-dim/60">
                {userEmail.endsWith("@gmail.com") || userEmail.endsWith("@googlemail.com")
                  ? "Google account detected"
                  : "We'll send confirmation emails here"}
              </p>
            </div>

            {userEmail.endsWith("@gmail.com") || userEmail.endsWith("@googlemail.com")
              ? null
              : (
                <div>
                  <label className="block text-sm font-medium text-bone-dim mb-2">
                    Full name
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none placeholder:text-bone-dim/60 focus:border-ember"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-bone-dim mb-2">
                  How will you use SETUVO?
                </label>
                <select
                  className="w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none placeholder:text-bone-dim/60 focus:border-ember"
                >
                  <option value="organizer">I organize events</option>
                  <option value="sponsor">I sponsor events</option>
                </select>
              </div>

              {selectedRole === "organizer" && (
                <div>
                  <label className="block text-sm font-medium text-bone-dim mb-2">
                    Organization / College
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none placeholder:text-bone-dim/60 focus:border-ember"
                  />
                </div>
              )}

              {selectedRole === "organizer" && (
                <div>
                  <label className="block text-sm font-medium text-bone-dim mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    className="w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none placeholder:text-bone-dim/60 focus:border-ember"
                  />
                </div>
              )}

              {selectedRole === "organizer" && (
                <div>
                  <label className="block text-sm font-medium text-bone-dim mb-2">
                    Phone number
                  </label>
                  <input
                    type="tel"
                    className="w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none placeholder:text-bone-dim/60 focus:border-ember"
                  />
                </div>
              )}

              {selectedRole === "sponsor" && (
                <div>
                  <label className="block text-sm font-medium text-bone-dim mb-2">
                    Company
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none placeholder:text-bone-dim/60 focus:border-ember"
                  />
                </div>
              )}

              {selectedRole === "sponsor" && (
                <div>
                  <label className="block text-sm font-medium text-bone-dim mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    className="w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none placeholder:text-bone-dim/60 focus:border-ember"
                  />
                </div>
              )}

              {selectedRole === "sponsor" && (
                <div>
                  <label className="block text-sm font-medium text-bone-dim mb-2">
                    Phone number
                  </label>
                  <input
                    type="tel"
                    className="w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none placeholder:text-bone-dim/60 focus:border-ember"
                  />
                </div>
              )}

              <div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-ember py-3.5 font-medium text-ink transition-colors hover:bg-ember-soft disabled:opacity-50"
                  disabled={true}
                >
                  Request role access
                </button>
              </div>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-bone-dim">
            Your role request will be reviewed by an admin. You will be notified once approved.
          </p>
        </div>
      </main>
  );
}