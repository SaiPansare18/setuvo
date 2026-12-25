"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/navigation/Navbar";
import { useAuth } from "@/lib/supabase/auth-context";
import { getBrowserClient } from "@/lib/supabase/client";

type Request = { id: string; event_id: string; sponsor_id: string; sponsor_name: string; event_name: string; organizer_name: string; message: string; status: string; direction: string };

export default function RequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [myEvents, setMyEvents] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const userId = user?.id;

  useEffect(() => {
    const db = getBrowserClient();
    if (!db || !userId) return;
    db.from("sponsorship_requests").select("*").order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setRequests((data ?? []) as Request[]);
      });
    db.from("events").select("id").eq("organizer_id", userId)
      .then(({ data }) => setMyEvents(((data ?? []) as { id: string }[]).map((e) => e.id)));
    db.from("sponsors").select("id").eq("user_id", userId)
      .then(({ data }) => setBrands(((data ?? []) as { id: string }[]).map((s) => s.id)));
  }, [userId, version]);

  async function answer(id: string, status: "accepted" | "rejected") {
    const result = await getBrowserClient()?.from("sponsorship_requests")
      .update({ status, updated_at: new Date().toISOString() }).eq("id", id).select("id");
    setError(result?.error?.message ?? (result?.data?.length ? "" : "You can't answer this request."));
    setVersion((v) => v + 1);
  }

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 pt-32 pb-20 space-y-4">
        <h1 className="font-display text-4xl">Requests</h1>
        {error && <p className="text-rose-400 text-sm">{error}</p>}
        {!requests.length && <p className="text-bone-dim text-sm">No requests yet.</p>}
        {requests.map((r) => (
          <div key={r.id} className="rounded-2xl border border-ink-line bg-ink-soft p-6 space-y-2">
            <h2 className="font-display text-xl">{r.event_name} → {r.sponsor_name}</h2>
            <p className="text-sm text-bone-dim">From {r.direction === "organizer_to_sponsor" ? r.organizer_name : r.sponsor_name} • <span className="text-ember">{r.status}</span></p>
            <p className="text-sm">{r.message}</p>
            <a href={`/requests/${r.id}`} className="text-sm text-ember">Open chat and agreement</a>
            {r.status === "pending" && (r.direction === "organizer_to_sponsor" ? brands.includes(r.sponsor_id) : myEvents.includes(r.event_id)) && (
              <div className="flex gap-3 pt-2">
                <button onClick={() => answer(r.id, "accepted")} className="rounded-full bg-ember px-5 py-2 text-sm font-medium text-ink">Accept</button>
                <button onClick={() => answer(r.id, "rejected")} className="rounded-full border border-ink-line px-5 py-2 text-sm">Reject</button>
              </div>
            )}
          </div>
        ))}
      </main>
    </div>
  );
}
