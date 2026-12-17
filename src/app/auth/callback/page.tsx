"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getCallbackClient } from "@/lib/supabase/client";
import { fetchMyRoleBrowser, type UserRole } from "@/lib/supabase/queries";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const hasExchanged = useRef(false);

  useEffect(() => {
    if (hasExchanged.current) return;
    hasExchanged.current = true;

    const supabase = getCallbackClient();
    const code = searchParams.get("code");

    const exchange = supabase && code
      ? supabase.auth.exchangeCodeForSession(code)
      : Promise.reject(new Error(supabase ? "Missing OAuth code." : "Supabase not configured."));

    exchange
      .then(async ({ data: { user } }: { data: { user: import("@supabase/supabase-js").User | null } }) => {
        if (user) {
          const role = await fetchMyRoleBrowser(user.id);
          if (!role) {
            // No role yet - redirect to onboarding
            router.replace(`/onboarding?redirectTo=${encodeURIComponent("/dashboard")}`);
          } else {
            router.replace(`/dashboard/${role}`);
          }
        } else {
          router.replace("/auth");
        }
      })
      .catch((err: unknown) => {
        setError((err as Error)?.message ?? "Authentication failed.");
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