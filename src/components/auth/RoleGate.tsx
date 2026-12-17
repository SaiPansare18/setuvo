"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/supabase/auth-context";

interface RoleGateProps {
  children: React.ReactNode;
  allowedRole: "organizer" | "sponsor";
  fallback?: React.ReactNode;
}

export default function RoleGate({ children, allowedRole, fallback }: RoleGateProps) {
  const { user, role, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace(`/auth?redirectTo=${encodeURIComponent(pathname)}`);
      } else if (role && role !== allowedRole) {
        router.replace(`/dashboard/${role}`);
      }
    }
  }, [loading, user, role, router, pathname, allowedRole]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-200px)]">
        <div className="w-10 h-10 rounded-full border-4 border-ember/20 border-t-ember animate-spin" />
      </div>
    );
  }

  if (!user) {
    return fallback || (
      <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-200px)]">
        <div className="rounded-2xl border border-ink-line bg-ink-soft p-8 text-center">
          <p className="font-display text-ember">Redirecting…</p>
          <p className="mt-2 text-sm text-bone-dim">Please sign in to continue.</p>
        </div>
      </div>
    );
  }

  if (role && role !== allowedRole) {
    return fallback || (
      <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-200px)]">
        <div className="rounded-2xl border border-ink-line bg-ink-soft p-8 text-center">
          <p className="font-display text-ember">Access denied</p>
          <p className="mt-2 text-sm text-bone-dim">
            This page is for {allowedRole}s only.{" "}
            <span className="text-ember">Redirecting to your dashboard…</span>
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}