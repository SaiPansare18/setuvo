"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "@/components/navigation/Navbar";
import { useAuth } from "@/lib/supabase/auth-context";
import { getBrowserClient } from "@/lib/supabase/client";
import { getEvents, getMyEvents, setEventStatus } from "@/lib/supabase/queries";
import type { Event } from "@/types";

const tabs = ["All", "Joined", "Upcoming", "Completed", "Hosted"] as const;

export default function EventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [joined, setJoined] = useState<string[]>([]);
  const [passed, setPassed] = useState<string[]>([]);
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState("");
  const [version, setVersion] = useState(0);
  const userId = user?.id;

  useEffect(() => {
    Promise.all([getEvents(), userId ? getMyEvents(userId) : Promise.resolve([])])
      .then(([live, own]) => { setToday(new Date().toLocaleDateString("en-CA")); setEvents([...own, ...live.filter((e) => !own.some((o) => o.id === e.id))]); })
      .catch((e) => setError("Could not load events: " + e.message))
      .finally(() => setLoading(false));
    if (userId) getBrowserClient()?.from("registrations").select("event_id").eq("user_id", userId)
      .then(({ data }) => setJoined(((data ?? []) as { event_id: string }[]).map((r) => r.event_id)));
    if (userId) getBrowserClient()?.from("passes").select("event_id, email").eq("email", user?.email?.toLowerCase() ?? "")
      .then(({ data }) => setPassed(((data ?? []) as { event_id: string }[]).map((p) => p.event_id)));
  }, [userId, user?.email, version]);

  const done = (e: Event) => e.status === "closed" || String(e.date) < today;
  const match: Record<(typeof tabs)[number], (e: Event) => boolean> = {
    All: () => true,
    Joined: (e) => (joined.includes(e.id) || passed.includes(e.id)),
    Upcoming: (e) => !done(e),
    Completed: done,
    Hosted: (e) => e.organizerId === userId,
  };
  const shown = events.filter((e) => match[tab](e) && `${e.title} ${e.city}`.toLowerCase().includes(search.toLowerCase()));

  const publish = (id: string) =>
    setEventStatus(id, "live").then(() => setVersion((v) => v + 1)).catch(() => setError("Could not publish the event."));

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 lg:px-10 pt-36 pb-20 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-4 w-full max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-ink-soft px-4 py-1.5 text-sm text-bone-dim">
              <span className="h-2 w-2 rounded-full bg-ember animate-pulse" /> Event operations
            </span>
            <h1 className="font-display text-5xl sm:text-6xl">Your events</h1>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search events by name or city" className="w-full rounded-full border border-ink-line bg-ink-soft px-6 py-3 outline-none transition-colors focus:border-ember" />
          </div>
          <div className="flex gap-3">
            {(["Joined", "Hosted", "Completed"] as const).map((t, i) => (
              <motion.div key={t} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="rounded-2xl border border-ink-line bg-ink-soft px-5 py-4">
                <p className="font-display text-3xl">{events.filter(match[t]).length}</p>
                <p className="text-sm text-bone-dim">{t}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto border-y border-ink-line py-3">
          {tabs.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`relative whitespace-nowrap rounded-full px-5 py-2 text-sm ${tab === t ? "text-ember" : "text-bone-dim"}`}>
              {tab === t && <motion.span layoutId="tab" className="absolute inset-0 rounded-full bg-ember/10 border border-ember/30" transition={{ type: "spring", stiffness: 350, damping: 30 }} />}
              <span className="relative">{t} {events.filter(match[t]).length}</span>
            </button>
          ))}
        </div>
        {error && <p className="text-rose-400 text-sm">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading && [1, 2].map((n) => <div key={n} className="h-64 animate-pulse rounded-3xl bg-ink-soft" />)}
          <AnimatePresence mode="popLayout">
            {shown.map((e, i) => {
              const own = e.organizerId === userId;
              return (
                <motion.article key={e.id} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} whileHover={{ y: -6 }} transition={{ delay: i * 0.05 }} className="relative flex flex-col rounded-3xl border border-ink-line bg-ink-soft p-6 hover:border-ember/40">
                  <span className="self-start rounded-full border border-ember/30 px-3 py-0.5 text-xs text-ember">
                    {e.status === "draft" ? "Draft" : done(e) ? "Completed" : "Upcoming"}
                  </span>
                  <h2 className="font-display text-2xl mt-3">{e.title}</h2>
                  <div className="mt-4 rounded-2xl bg-ink p-4 text-sm text-bone-dim">
                    <p>{e.date}</p>
                    <p>{e.venue}, {e.city}</p>
                  </div>
                  {/* Ticket tear line with notches */}
                  <div className="relative -mx-6 my-5 border-t border-dashed border-ink-line">
                    <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-ink" />
                    <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-ink" />
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-3">
                    <p className="text-xs text-bone-dim">{own ? "Host" : (joined.includes(e.id) || passed.includes(e.id)) ? "Registered" : `${e.audience} expected`}</p>
                    {own && e.status === "draft" ? (
                      <button onClick={() => publish(e.id)} className="rounded-2xl bg-ember px-5 py-2 text-sm font-medium text-ink">Publish</button>
                    ) : (
                      <Link href={passed.includes(e.id) && !own ? `/events/${e.id}/pass` : `/events/${e.id}`} className="rounded-2xl bg-ember px-5 py-2 text-sm font-medium text-ink transition-transform hover:scale-105">
                        {own ? "Dashboard →" : (joined.includes(e.id) || passed.includes(e.id)) || done(e) ? "View →" : "Join event →"}
                      </Link>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
          <motion.div whileHover={{ scale: 1.02 }}>
            <Link href={user ? "/events/new" : "/auth"} className="flex h-full min-h-64 flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-ink-line hover:border-ember/50">
              <span className="rounded-2xl bg-ink-soft px-4 py-2 text-2xl text-ember">+</span>
              <span className="font-display text-xl">Create new event</span>
              <span className="text-sm text-bone-dim">You become its organiser.</span>
            </Link>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
