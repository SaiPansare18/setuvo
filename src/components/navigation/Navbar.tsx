"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/lib/supabase/auth-context";
import { getBrowserClient } from "@/lib/supabase/client";

const pill = "rounded-2xl px-4 py-2 text-sm font-medium transition-all hover:-translate-y-0.5";

export default function Navbar() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState({ name: "", sponsor: false, admin: false });
  const userId = user?.id;

  useEffect(() => {
    const db = getBrowserClient();
    if (!db || !userId) return;
    Promise.all([
      db.from("profiles").select("full_name").eq("id", userId).single(),
      db.rpc("is_active_sponsor"),
      db.rpc("is_super_admin"),
    ]).then(([p, s, a]) => setMe({
      name: (p.data as { full_name?: string } | null)?.full_name ?? "",
      sponsor: s.data === true,
      admin: a.data === true,
    }));
  }, [userId]);

  const name = me.name || user?.email || "Account";
  const links = [["/events", "Your events"], ["/sponsors", "Sponsors"], ["/requests", "Requests"],
    ...(me.sponsor ? [["/sponsor/listing", "My brand"]] : []),
    ...(me.admin ? [["/admin/invites", "Sponsor invites"]] : [])];

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 120, damping: 18 }}
      className="fixed top-4 left-4 right-4 z-50 mx-auto max-w-7xl rounded-full border border-ink-line bg-ink-soft/80 shadow-xl backdrop-blur-md"
    >
      <nav className="flex h-16 items-center justify-between gap-3 px-6">
        <Link href="/" className="font-display text-xl tracking-tight text-bone">SETUVO</Link>
        {!user ? (
          <Link href="/auth" className={`${pill} bg-ember text-ink`}>Sign in</Link>
        ) : (
          <div className="flex items-center gap-3">
            {me.sponsor ? (
              <Link href="/sponsor/listing" className={`${pill} hidden sm:block border border-ember/40 text-ember`}>List your brand</Link>
            ) : (
              <button disabled title="For invited sponsors" className="hidden sm:block rounded-2xl border border-ink-line px-4 py-2 text-sm text-bone-dim opacity-50 cursor-not-allowed">List your brand</button>
            )}
            <Link href="/events/new" className={`${pill} bg-ember text-ink shadow-lg shadow-ember/30`}>+ Create event</Link>
            <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Profile menu" className="h-10 w-10 rounded-full bg-ember/15 font-display text-ember uppercase">
              {name[0]}
            </button>
          </div>
        )}
      </nav>
      <AnimatePresence>
        {open && user && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }} transition={{ duration: 0.2 }}
            className="absolute right-0 top-20 w-72 origin-top-right rounded-3xl border border-ink-line bg-ink-soft p-5 shadow-2xl"
          >
            <p className="font-display text-lg truncate">{name}</p>
            <p className="text-xs text-bone-dim truncate">{user.email}</p>
            <div className="flex gap-2 py-3 text-xs text-ember">
              <span className="rounded-full bg-ember/10 px-3 py-1">Participant</span>
              {me.sponsor && <span className="rounded-full bg-ember/10 px-3 py-1">Sponsor</span>}
            </div>
            <div className="border-y border-ink-line py-2">
              {links.map(([href, label]) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2 text-sm hover:bg-ember/10 hover:text-ember">{label}</Link>
              ))}
            </div>
            <button onClick={signOut} className="mt-3 w-full rounded-2xl border border-ink-line py-2 text-sm text-bone-dim hover:text-ember">Sign out</button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
