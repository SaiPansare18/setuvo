"use client";

import { Suspense, useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase/client";
import { fetchMyRole, type UserRole } from "@/lib/supabase/queries";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const hasExchanged = useRef(false);

  useEffect(() => {
    if (hasExchanged.current) return;
    hasExchanged.current = true;

    const supabase = getSupabaseClient();
    if (!supabase) {
      setError("Supabase not configured.");
      return;
    }
    const code = searchParams.get("code");
    if (!code) {
      setError("Missing OAuth code.");
      return;
    }
    supabase.auth
      .exchangeCodeForSession(code)
      .then(async ({ data: { user } }) => {
        if (user) {
          let role = await fetchMyRole(user.id);
          if (!role) {
            const fallback: UserRole =
              user.user_metadata?.role === "sponsor" ? "sponsor" : "organizer";
            await supabase.from("profiles").upsert({
              id: user.id,
              full_name:
                user.user_metadata?.full_name || user.email?.split("@")[0] || "User",
              role: fallback,
            });
            role = fallback;
          }
          router.replace(`/dashboard/${role}`);
        } else {
          router.replace("/auth");
        }
      })
      .catch((err) => {
        setError(err?.message ?? "Authentication failed.");
      });
  }, [searchParams, router]);

  return (
    <div className="rounded-2xl border border-ink-line bg-ink-soft p-8 text-center">
      {error ? (
        <>
          <p className="font-display text-rose-400">Authentication failed</p>
          <p className="mt-2 text-sm text-bone-dim">{error}</p>
        </>
      ) : (
        <>
          <p className="font-display text-ember">Signing in…</p>
          <p className="mt-2 text-sm text-bone-dim">Please wait while we complete your login.</p>
        </>
      )}
    </div>
  );
}

export default function AuthCallback() {
  return (
    <main className="flex-1 flex items-center justify-center">
      <Suspense
        fallback={
          <div className="rounded-2xl border border-ink-line bg-ink-soft p-8 text-center">
            <p className="font-display text-ember">Signing in…</p>
            <p className="mt-2 text-sm text-bone-dim">Please wait while we complete your login.</p>
          </div>
        }
      >
        <CallbackHandler />
      </Suspense>
    </main>
  );
}