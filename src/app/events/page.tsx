"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/components/navigation/Navbar";
import { useAuth } from "@/lib/supabase/auth-context";
import { getEvents, getMyEvents, setEventStatus } from "@/lib/supabase/queries";
import type { Event } from "@/types";

export default function EventsPage() {
  const { user } = useAuth();
  const [live, setLive] = useState<Event[]>([]);
  const [mine, setMine] = useState<Event[]>([]);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const userId = user?.id;

  useEffect(() => {
    Promise.all([getEvents(), userId ? getMyEvents(userId) : Promise.resolve([])])
      .then(([all, own]) => { setLive(all); setMine(own); })
      .catch((e) => setError("Could not load events: " + e.message));
  }, [userId, version]);

  const publish = (id: string) =>
    setEventStatus(id, "live")
      .then(() => setVersion((v) => v + 1))
      .catch(() => setError("Could not publish the event."));

  const grid = (events: Event[], owner: boolean) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {events.map((e, i) => (
        <motion.div
          key={e.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border border-ink-line bg-ink-soft p-6 hover:border-ember/40 transition-colors"
        >
          <h3 className="font-display text-xl text-bone mb-2">{e.title}</h3>
          <p className="text-bone-dim text-sm">{e.city} • {e.venue} • {e.date}</p>
          <p className="text-bone-dim text-sm mt-2 line-clamp-3">{e.description}</p>
          <Link href={`/events/${e.id}`} className="mt-3 block text-sm text-ember">View event</Link>
          {owner && e.status === "draft" && (
            <button onClick={() => publish(e.id)} className="mt-4 rounded-full bg-ember px-5 py-2 text-sm font-medium text-ink hover:bg-ember-soft">
              Publish
            </button>
          )}
        </motion.div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 lg:px-10 pt-32 pb-20 space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-4xl">Events</h1>
          <Link href={user ? "/events/new" : "/auth"} className="rounded-full bg-ember px-6 py-3 font-medium text-ink hover:bg-ember-soft">
            Create event
          </Link>
        </div>
        {error && <p className="text-rose-400 text-sm">{error}</p>}
        {mine.length > 0 && (
          <section className="space-y-6">
            <h2 className="font-display text-2xl">Your events</h2>
            {grid(mine, true)}
          </section>
        )}
        <section className="space-y-6">
          <h2 className="font-display text-2xl">Live events</h2>
          {live.length ? grid(live, false) : <p className="text-bone-dim text-sm">No live events yet.</p>}
        </section>
      </main>
    </div>
  );
}
