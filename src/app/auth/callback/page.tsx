"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getBrowserClient } from "@/lib/supabase/client";

function Status({ error }: { error?: string | null }) {
  return (
    <div className="rounded-2xl border border-ink-line bg-ink-soft p-8 text-center">
      <p className={`font-display ${error ? "text-rose-400" : "text-ember"}`}>
        {error ? "Authentication failed" : "Signing in…"}
      </p>
      <p className="mt-2 text-sm text-bone-dim">
        {error ?? "Please wait while we complete your login."}
      </p>
    </div>
  );
}

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const hasChecked = useRef(false);

  useEffect(() => {
    if (hasChecked.current) return;
    hasChecked.current = true;

    const oauthError = searchParams.get("error_description");
    const supabase = getBrowserClient();

    // getSession() waits for the automatic code exchange to finish
    Promise.resolve(supabase?.auth.getSession())
      .then((result) => {
        if (result?.data.session) router.replace("/dashboard");
        else setError(oauthError ?? result?.error?.message ?? "Sign-in failed. Please try again.");
      })
      .catch(() => setError("Sign-in failed. Please try again."));
  }, [searchParams, router]);

  return <Status error={error} />;
}

export default function AuthCallback() {
  return (
    <main className="flex-1 flex items-center justify-center">
      <Suspense fallback={<Status />}>
        <CallbackHandler />
      </Suspense>
    </main>
  );
}
