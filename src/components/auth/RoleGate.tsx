"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/supabase/auth-context";
import type { UserRole } from "@/lib/supabase/queries";

export default function RoleGate({ role, children }: { role: UserRole; children: React.ReactNode }) {
  const { user, loading, role: myRole } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/auth");
      return;
    }
    if (myRole && myRole !== role) {
      router.replace(`/dashboard/${myRole}`);
    }
  }, [loading, user, myRole, role, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-pulse rounded-full bg-ember" />
      </div>
    );
  }

  if (myRole && myRole !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-pulse rounded-full bg-ember" />
      </div>
    );
  }

  return <>{children}</>;
}
