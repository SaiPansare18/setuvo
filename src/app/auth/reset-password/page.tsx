"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, Check, ArrowLeft } from "lucide-react";
import { getBrowserClient } from "@/lib/supabase/client";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const code = searchParams.get("code");
  const type = searchParams.get("type");

  const [step, setStep] = useState<"request" | "confirm" | "done">(
    code && type === "recovery" ? "confirm" : "request"
  );

  const validateEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!email.trim()) next.email = "Required.";
    else if (!validateEmail(email)) next.email = "Enter a valid email.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const supabase = getBrowserClient();
    if (!supabase) {
      setMessage("Demo mode — check your email for the reset link (not sent in demo).");
      setStep("done");
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });
    setBusy(false);

    if (error) {
      setErrors({ form: error.message });
      return;
    }

    setMessage("Check your email for the password reset link. It expires in 1 hour.");
    setStep("done");
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (password.length < 8) next.password = "At least 8 characters.";
    if (password !== confirmPassword) next.confirm = "Passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const supabase = getBrowserClient();
    if (!supabase) {
      setMessage("Demo mode — password updated locally.");
      setStep("done");
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);

    if (error) {
      setErrors({ form: error.message });
      return;
    }

    setMessage("Password updated. Redirecting to sign in…");
    setStep("done");
    setTimeout(() => router.push("/auth"), 1500);
  };

  if (step === "done") {
    return (
      <div className="rounded-2xl border border-ember/40 bg-ember/10 p-8 text-center">
        <Check size={32} className="mx-auto text-ember" />
        <p className="font-display mt-4 text-2xl">Done</p>
        <p className="mt-2 text-sm text-bone-dim">{message}</p>
        <Link
          href="/auth"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink-line px-6 py-3 text-sm font-medium text-bone hover:bg-ink transition-colors"
        >
          <ArrowLeft size={16} /> Back to sign in
        </Link>
      </div>
    );
  }

  const field =
    "mt-1.5 w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none placeholder:text-bone-dim/60 focus:border-ember";
  const label = "text-xs uppercase tracking-widest text-bone-dim";
  const err = "mt-1 text-xs text-rose-400";

  return (
    <div className="rounded-2xl border border-ink-line bg-ink-soft p-8">
      <Link
        href="/auth"
        className="inline-flex items-center gap-1.5 text-sm text-bone-dim hover:text-bone transition-colors mb-6"
      >
        <ArrowLeft size={16} /> Back
      </Link>

      {step === "request" ? (
        <>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-ember/10 flex items-center justify-center">
              <Mail size={24} className="text-ember" />
            </div>
            <div>
              <p className="font-display text-xl">Reset password</p>
              <p className="text-sm text-bone-dim">Enter your email to receive a reset link</p>
            </div>
          </div>

          <form onSubmit={handleRequest} noValidate className="space-y-4">
            <div>
              <label htmlFor="rEmail" className={label}>Email</label>
              <input id="rEmail" type="email" className={field} value={email}
                onChange={(e) => setEmail(e.target.value)} />
              {errors.email && <p className={err}>{errors.email}</p>}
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
              {busy ? "Sending…" : "Send reset link"}
            </button>
          </form>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-ember/10 flex items-center justify-center">
              <Lock size={24} className="text-ember" />
            </div>
            <div>
              <p className="font-display text-xl">New password</p>
              <p className="text-sm text-bone-dim">Enter your new password (min 8 characters)</p>
            </div>
          </div>

          <form onSubmit={handleConfirm} noValidate className="space-y-4">
            <div>
              <label htmlFor="rPass" className={label}>New password</label>
              <input id="rPass" type="password" className={field} value={password}
                onChange={(e) => setPassword(e.target.value)} />
              {errors.password && <p className={err}>{errors.password}</p>}
            </div>
            <div>
              <label htmlFor="rConfirm" className={label}>Confirm password</label>
              <input id="rConfirm" type="password" className={field} value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)} />
              {errors.confirm && <p className={err}>{errors.confirm}</p>}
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
              {busy ? "Updating…" : "Update password"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="flex-1 flex items-center justify-center min-h-[calc(100vh-200px)] px-6">
      <Suspense
        fallback={
          <div className="w-full max-w-md animate-pulse rounded-2xl border border-ink-line bg-ink-soft h-96" />
        }
      >
        <div className="w-full max-w-md">
          <ResetPasswordForm />
        </div>
      </Suspense>
    </main>
  );
}