"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/supabase/auth-context";
import { getBrowserClient } from "@/lib/supabase/client";

const base = "rounded-full border px-8 py-4 font-medium";
const open = `${base} border-ember/40 text-ember hover:bg-ember/10`;

export default function SponsorActions() {
  const { user } = useAuth();
  const [access, setAccess] = useState({ id: "", sponsor: false, admin: false });
  const userId = user?.id;

  useEffect(() => {
    const db = getBrowserClient();
    if (!db || !userId) return;
    Promise.all([db.rpc("is_active_sponsor"), db.rpc("is_super_admin")]).then(([s, a]) =>
      setAccess({ id: userId, sponsor: s.data === true, admin: a.data === true }));
  }, [userId]);

  const mine = access.id === userId;
  return (
    <>
      {mine && access.sponsor ? (
        <Link href="/sponsor/listing" className={open}>List your brand</Link>
      ) : (
        <button disabled title="For invited sponsors" className={`${base} border-ink-line text-bone-dim opacity-50 cursor-not-allowed`}>
          List your brand
        </button>
      )}
      {mine && access.admin && <Link href="/admin/invites" className={open}>Sponsor invites</Link>}
    </>
  );
}
