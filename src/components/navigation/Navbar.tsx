"use client";

import Link from "next/link";
import { useAuth } from "@/lib/supabase/auth-context";

export default function Navbar() {
  const { user, loading, signOut } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-ink-line/60 bg-ink/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-10">
        <Link href="/" className="font-display text-xl tracking-tight text-bone">
          SETUVO
        </Link>

        {!loading && (
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-bone-dim">Signed in</span>
                <Link href="/events" className="text-sm text-bone-dim hover:text-ember">Events</Link>
                <Link href="/sponsors" className="text-sm text-bone-dim hover:text-ember">Sponsors</Link>
                <Link href="/requests" className="text-sm text-bone-dim hover:text-ember">Requests</Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="cursor-pointer rounded-full bg-ember/10 px-3 py-1 text-xs text-ember font-medium transition-colors hover:bg-ember/20"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                className="rounded-full bg-ember px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-ember-soft"
              >
                Sign in
              </Link>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
