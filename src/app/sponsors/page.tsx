"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/navigation/Navbar";
import { useAuth } from "@/lib/supabase/auth-context";
import { getBrowserClient } from "@/lib/supabase/client";

type Sponsor = { id: string; name: string; tagline: string | null; industry: string | null; description: string | null };
type MyEvent = { id: string; title: string };
const field = "w-full rounded-2xl border border-ink-line bg-ink px-4 py-3 text-sm text-bone outline-none focus:border-ember";

export default function SponsorsPage() {
  const { user } = useAuth();
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [events, setEvents] = useState<MyEvent[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const userId = user?.id;

  useEffect(() => {
    const db = getBrowserClient();
    if (!db) return;
    db.from("sponsors").select("*").order("name").then(({ data }) => setSponsors((data ?? []) as Sponsor[]));
    if (userId) db.from("events").select("id, title").eq("organizer_id", userId).eq("status", "live")
      .then(({ data }) => setEvents((data ?? []) as MyEvent[]));
  }, [userId]);

  async function send(e: React.FormEvent<HTMLFormElement>, sponsor: Sponsor) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const db = getBrowserClient();
    const event = events.find((x) => x.id === data.get("event"));
    if (!db || !user || !event) return;
    const { data: profile } = await db.from("profiles").select("full_name").eq("id", user.id).single();
    const name = (profile as { full_name?: string } | null)?.full_name || "Organiser";
    const { error } = await db.from("sponsorship_requests").insert({
      direction: "organizer_to_sponsor", initiator_id: user.id, initiator_name: name,
      initiator_email: "", organizer_name: name, sponsor_id: sponsor.id, sponsor_name: sponsor.name,
      event_id: event.id, event_name: event.title, message: String(data.get("message")).trim(),
    });
    setNotes((n) => ({ ...n, [sponsor.id]: error ? error.message : "Request sent." }));
    if (!error) form.reset();
  }

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 lg:px-10 pt-32 pb-20 space-y-6">
        <h1 className="font-display text-4xl">Sponsors</h1>
        {!sponsors.length && <p className="text-bone-dim text-sm">No sponsors listed yet.</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sponsors.map((s) => (
            <div key={s.id} className="rounded-2xl border border-ink-line bg-ink-soft p-6 space-y-3">
              <h2 className="font-display text-xl">{s.name}</h2>
              <p className="text-sm text-ember">{[s.industry, s.tagline].filter(Boolean).join(" • ")}</p>
              <p className="text-sm text-bone-dim">{s.description}</p>
              {events.length ? (
                <form onSubmit={(e) => send(e, s)} className="space-y-3">
                  <select name="event" className={field}>
                    {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
                  </select>
                  <textarea name="message" required placeholder="What are you asking for?" className={field} />
                  <button className="rounded-full bg-ember px-5 py-2 text-sm font-medium text-ink hover:bg-ember-soft">Send request</button>
                </form>
              ) : (
                <p className="text-sm text-bone-dim">Publish an event to send a request.</p>
              )}
              {notes[s.id] && <p className="text-sm text-bone-dim">{notes[s.id]}</p>}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
