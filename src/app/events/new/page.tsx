"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navigation/Navbar";
import { useAuth } from "@/lib/supabase/auth-context";
import { createEvent } from "@/lib/supabase/queries";
import type { EventCategory } from "@/types";

const field = "w-full rounded-2xl border border-ink-line bg-ink px-4 py-3 text-bone outline-none focus:border-ember";

export default function NewEventPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return setError("Sign in to create an event.");
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const slug = get("title").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    setSaving(true);
    try {
      await createEvent({
        slug: `${slug}-${crypto.randomUUID().slice(0, 6)}`,
        organizer_id: user.id,
        title: get("title"),
        category: get("category") as EventCategory,
        city: get("city"),
        venue: get("venue"),
        date: get("date"),
        audience: Number(get("audience")),
        description: get("description"),
        funding_goal: 0,
      });
      router.push("/events");
    } catch (err) {
      setError((err as { message?: string }).message ?? "Could not create the event.");
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-xl mx-auto px-6 pt-32 pb-20">
        <form onSubmit={submit} className="rounded-2xl border border-ink-line bg-ink-soft p-8 space-y-4">
          <h1 className="font-display text-3xl">Create event</h1>
          <input name="title" required placeholder="Event name" className={field} />
          <select name="category" className={field}>
            {["tech", "cultural", "sports", "music", "business", "food"].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input name="city" required placeholder="City" className={field} />
          <input name="venue" required placeholder="Venue" className={field} />
          <input name="date" type="date" required aria-label="Date" className={field} />
          <input name="audience" type="number" min="0" required placeholder="Expected audience" className={field} />
          <textarea name="description" required rows={4} placeholder="Description" className={field} />
          {error && <p className="text-rose-400 text-sm">{error}</p>}
          <button disabled={saving} className="w-full rounded-full bg-ember py-3 font-medium text-ink hover:bg-ember-soft disabled:opacity-50">
            {saving ? "Saving…" : "Save as draft"}
          </button>
        </form>
      </main>
    </div>
  );
}
