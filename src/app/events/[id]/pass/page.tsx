"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import QRCode from "qrcode";
import Navbar from "@/components/navigation/Navbar";
import { useAuth } from "@/lib/supabase/auth-context";
import { getBrowserClient } from "@/lib/supabase/client";

type Pass = { name: string; code: string; checked_in_at: string | null };
type Info = { title: string; date: string; start_time: string; venue: string; city: string };

export default function PassPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [pass, setPass] = useState<Pass | null>(null);
  const [info, setInfo] = useState<Info | null>(null);
  const [qr, setQr] = useState("");
  const [status, setStatus] = useState("Loading…");
  const email = user?.email?.toLowerCase();

  useEffect(() => {
    const db = getBrowserClient();
    if (!db || !email || !user) return;
    db.from("events").select("title, date, start_time, venue, city").eq("id", id).single()
      .then(({ data }) => setInfo(data as Info));
    async function load() {
      const { data } = await db!.from("passes").select("name, code, checked_in_at").eq("event_id", id).eq("email", email!).limit(1);
      const mine = (data?.[0] as Pass) ?? null;
      setPass(mine);
      if (mine) return setQr(await QRCode.toDataURL(mine.code, { margin: 1, width: 440 }));
      const reg = await db!.from("registrations").select("status").eq("event_id", id).eq("user_id", user!.id).limit(1);
      const state = (reg.data?.[0] as { status: string } | undefined)?.status;
      setStatus(state ? `Your registration is ${state}. Your pass appears once it's approved.` : "No pass yet for this account.");
    }
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [id, email, user]);

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-sm mx-auto px-6 pt-28 pb-20 text-center">
        {pass ? (
          <motion.div initial={{ opacity: 0, y: -60, rotate: -6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ type: "spring", stiffness: 90, damping: 11 }} style={{ transformOrigin: "top center" }}>
            {/* Lanyard */}
            <div className="mx-auto h-14 w-3 bg-ember/60" />
            <div className="mx-auto h-4 w-16 rounded-md bg-ink-line" />
            <div className="rounded-3xl border border-ink-line bg-ink-soft p-6 space-y-4 shadow-2xl shadow-ember/20">
              <p className="font-display text-2xl">SETUVO</p>
              <p className="font-display text-3xl">{pass.name}</p>
              <span className={`inline-block rounded-full px-4 py-1 text-sm ${pass.checked_in_at ? "bg-emerald-500/15 text-emerald-400" : "bg-ember/15 text-ember"}`}>
                {pass.checked_in_at ? "Checked in" : "Not checked in"}
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {qr && <img src={qr} alt="Your entry QR code" className="mx-auto w-56 rounded-2xl bg-white p-2" />}
              {info && (
                <div className="border-t border-dashed border-ink-line pt-4 text-sm text-bone-dim">
                  <p className="font-display text-lg text-bone">{info.title}</p>
                  <p>{info.date} • {info.start_time.slice(0, 5)} IST</p>
                  <p>{info.venue}, {info.city}</p>
                </div>
              )}
            </div>
            <p className="mt-4 text-xs text-bone-dim">This code is only for you. Don’t share a screenshot of it.</p>
          </motion.div>
        ) : (
          <p className="rounded-3xl border border-ink-line bg-ink-soft p-8">{user ? status : "Sign in to see your pass."}</p>
        )}
        <Link href={`/events/${id}`} className="mt-6 inline-block text-ember">Event details</Link>
      </main>
    </div>
  );
}
