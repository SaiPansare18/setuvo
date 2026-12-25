"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/navigation/Navbar";
import { useAuth } from "@/lib/supabase/auth-context";
import { getBrowserClient } from "@/lib/supabase/client";

type Detail = { id: string; title: string; category: string; city: string; venue: string; date: string; audience: number; description: string; status: string; organizer_id: string; profiles: { full_name: string } | null };
type Brand = { id: string; name: string };

export default function EventPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [event, setEvent] = useState<Detail | null>(null);
  const [brand, setBrand] = useState<Brand | null>(null);
  const [note, setNote] = useState("");
  const userId = user?.id;

  useEffect(() => {
    const db = getBrowserClient();
    if (!db) return;
    db.from("events").select("*, profiles!organizer_id(full_name)").eq("id", id).single()
      .then(({ data, error }) => {
        if (error) setNote("Event not found.");
        else setEvent(data as Detail);
      });
    if (!userId) return;
    Promise.all([db.rpc("is_active_sponsor"), db.from("sponsors").select("id, name").eq("user_id", userId).limit(1)])
      .then(([active, own]) => setBrand(active.data === true ? ((own.data?.[0] as Brand) ?? null) : null));
  }, [id, userId]);

  async function offer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const db = getBrowserClient();
    if (!db || !userId || !brand || !event) return;
    const { error } = await db.from("sponsorship_requests").insert({
      direction: "sponsor_to_organizer", initiator_role: "sponsor", initiator_id: userId,
      initiator_name: brand.name, initiator_email: "", sponsor_id: brand.id, sponsor_name: brand.name,
      event_id: event.id, event_name: event.title, organizer_name: event.profiles?.full_name || "Organiser",
      message: String(new FormData(form).get("message")).trim(),
    });
    setNote(error ? error.message : "Offer sent.");
    if (!error) form.reset();
  }

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 pt-32 pb-20 space-y-6">
        {event && (
          <section className="rounded-2xl border border-ink-line bg-ink-soft p-8 space-y-3">
            <p className="text-sm text-ember">{event.category} • {event.status}</p>
            <h1 className="font-display text-4xl">{event.title}</h1>
            <p className="text-bone-dim">{event.city} • {event.venue} • {event.date}</p>
            <p className="text-bone-dim">Expected audience: {event.audience}</p>
            <p className="whitespace-pre-wrap">{event.description}</p>
          </section>
        )}
        {event && event.organizer_id === userId && <a href={`/events/${id}/manage`} className="block text-ember">Manage registrations</a>}
        {event && event.status === "live" && event.organizer_id !== userId && <a href={`/events/${id}/register`} className="inline-block rounded-full bg-ember px-6 py-3 font-medium text-ink">Register</a>}
        {event && brand && event.status === "live" && event.organizer_id !== userId && (
          <form onSubmit={offer} className="rounded-2xl border border-ink-line bg-ink-soft p-6 space-y-3">
            <h2 className="font-display text-2xl">Offer to sponsor as {brand.name}</h2>
            <textarea name="message" required rows={4} placeholder="What can you offer, and what do you expect?" className="w-full rounded-2xl border border-ink-line bg-ink px-4 py-3 text-bone outline-none focus:border-ember" />
            <button className="rounded-full bg-ember px-6 py-3 font-medium text-ink hover:bg-ember-soft">Send offer</button>
          </form>
        )}
        {note && <p className="text-sm text-bone-dim">{note}</p>}
      </main>
    </div>
  );
}
