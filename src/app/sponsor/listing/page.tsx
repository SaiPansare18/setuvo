"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/navigation/Navbar";
import { useAuth } from "@/lib/supabase/auth-context";
import { getBrowserClient } from "@/lib/supabase/client";

const field = "w-full rounded-2xl border border-ink-line bg-ink px-4 py-3 text-bone outline-none focus:border-ember";
const fields = [["name", "Brand name"], ["tagline", "Tagline"], ["industry", "Industry"], ["description", "What you sponsor"]];
type Listing = Record<string, string | null>;

export default function ListingPage() {
  const { user } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [message, setMessage] = useState("");
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    getBrowserClient()?.from("sponsors").select("*").eq("user_id", userId).limit(1)
      .then(({ data }) => setListing((data?.[0] as Listing) ?? {}));
  }, [userId]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const db = getBrowserClient();
    if (!db || !userId || !listing) return;
    const data = new FormData(e.currentTarget);
    const values: Listing = Object.fromEntries(fields.map(([k]) => [k, String(data.get(k)).trim()]));
    const query = listing.id
      ? db.from("sponsors").update(values).eq("id", listing.id)
      : db.from("sponsors").insert({ ...values, user_id: userId, slug: crypto.randomUUID() });
    const { data: saved, error } = await query.select().single();
    if (saved) setListing(saved as Listing);
    setMessage(error ? error.message : "Saved.");
  }

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-xl mx-auto px-6 pt-32 pb-20">
        {listing ? (
          <form onSubmit={save} className="rounded-2xl border border-ink-line bg-ink-soft p-8 space-y-4">
            <h1 className="font-display text-3xl">Your brand</h1>
            {fields.map(([k, label]) => (
              <input key={k} name={k} required={k === "name"} placeholder={label} defaultValue={listing[k] ?? ""} className={field} />
            ))}
            <button className="w-full rounded-full bg-ember py-3 font-medium text-ink hover:bg-ember-soft">Save</button>
            {message && <p className="text-sm text-bone-dim">{message}</p>}
          </form>
        ) : (
          <p className="text-bone-dim">{user ? "Loading…" : "Sign in to continue."}</p>
        )}
      </main>
    </div>
  );
}
