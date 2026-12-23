"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { getBrowserClient } from "@/lib/supabase/client";

export default function AuthPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [year, setYear] = useState(
    typeof document !== "undefined"
      ? new Date().getFullYear()
      : new Intl.DateTimeFormat("en", { year: "numeric" }).format()
  );

  useEffect(() => {
    const updateYear = () =>
      setYear(new Intl.DateTimeFormat("en", { year: "numeric" }).format());
    updateYear();
    const interval = setInterval(updateYear, 1000 * 60 * 60 * 24 * 365);
    return () => clearInterval(interval);
  }, []);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = getBrowserClient();
      if (!supabase) {
        throw new Error("Supabase client not initialized");
      }

      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: "offline",
            prompt: "select_account",
          },
        },
      });

      if (authError) {
        throw authError;
      }
    } catch (err: unknown) {
      console.error("Sign-in error:", err);
      const message = err instanceof Error ? err.message : "Failed to sign in with Google";
      setError(message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink text-bone flex flex-col justify-between p-6 lg:p-10">
      {/* Top Bar */}
      <header className="max-w-7xl mx-auto w-full flex justify-between items-center">
        <Link href="/" className="font-display text-xl tracking-tight text-bone">
          SETUVO
        </Link>
        <Link
          href="/"
          className="text-xs uppercase tracking-widest text-bone-dim hover:text-bone transition-colors"
        >
          Back to Home
        </Link>
      </header>

      {/* Main Auth Card */}
      <main className="max-w-md w-full mx-auto my-auto py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border border-ink-line bg-ink-soft p-8 sm:p-10 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-ember/5 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center mb-8">
            <h1 className="font-display text-3xl text-bone mb-2">Welcome Back</h1>
            <p className="text-bone-dim text-sm">
              Sign in or create your account automatically with Google.
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 p-4 text-center">
              <p className="text-rose-400 text-xs">{error}</p>
            </div>
          )}

          <p className="mt-8 text-center text-xs text-bone-dim/60">
            By continuing, you agree to SETUVO&apos;s terms of service and privacy policy.
          </p>

          <div className="space-y-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full rounded-full bg-bone py-4 px-6 font-medium text-ink transition-all hover:bg-bone-dim flex items-center justify-center gap-3 border border-ink-line shadow-sm disabled:opacity-50 hover:scale-[1.02]"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              {loading ? "Connecting to Google..." : "Continue with Google"}
            </button>
          </div>

          <p className="mt-8 text-center text-xs text-bone-dim/60">
            By continuing, you agree to SETUVO&apos;s terms of service and privacy policy.
          </p>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto w-full text-center text-xs text-bone-dim">
        &copy; {year} SETUVO. All rights reserved.
      </footer>
    </div>
  );
}
