"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/navigation/Navbar";
import { useAuth } from "@/lib/supabase/auth-context";
import { getBrowserClient } from "@/lib/supabase/client";

type Message = { id: number; sender_id: string; body: string; created_at: string };
type Agreement = { id: number; amount: number; terms: string; content_hash: string; organizer_name: string | null; organizer_signed_at: string | null; sponsor_name: string | null; sponsor_signed_at: string | null };
const field = "w-full rounded-2xl border border-ink-line bg-ink px-4 py-3 text-bone outline-none focus:border-ember";
const button = "rounded-full bg-ember px-6 py-3 font-medium text-ink hover:bg-ember-soft";
const card = "rounded-2xl border border-ink-line bg-ink-soft p-6 space-y-3";
const when = (d: string) => new Date(d).toLocaleString("en-IN");

export default function DealPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [deal, setDeal] = useState<Agreement | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const db = getBrowserClient();
    if (!db) return;
    const [r, m, a] = await Promise.all([
      db.from("sponsorship_requests").select("status").eq("id", id).single(),
      db.from("messages").select("*").eq("request_id", id).order("id"),
      db.from("agreements").select("*").eq("request_id", id).order("id", { ascending: false }).limit(1),
    ]);
    setStatus((r.data as { status: string } | null)?.status ?? "");
    setMessages((m.data ?? []) as Message[]);
    setDeal((a.data?.[0] as Agreement) ?? null);
  }

  useEffect(() => {
    const first = setTimeout(load);
    const timer = setInterval(load, 4000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [id, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function run(e: React.FormEvent<HTMLFormElement>, action: (data: FormData) => PromiseLike<{ error: { message: string } | null }> | undefined) {
    e.preventDefault();
    const form = e.currentTarget;
    const result = await action(new FormData(form));
    setError(result?.error?.message ?? "");
    if (!result?.error) form.reset();
    load();
  }

  const signed = deal?.organizer_signed_at && deal?.sponsor_signed_at;
  const signature = (label: string, name: string | null, at: string | null) =>
    <p className="text-sm text-bone-dim">{label}: {at ? `${name}, ${when(at)}` : "not signed"}</p>;

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 pt-32 pb-20 space-y-6">
        <section className={card}>
          <h1 className="font-display text-3xl">Chat</h1>
          <p className="text-sm text-ember">This chat is permanently recorded and may be used for legal purposes.</p>
          {messages.map((m) => (
            <div key={m.id} className={m.sender_id === user?.id ? "text-right" : ""}>
              <p className="whitespace-pre-wrap">{m.body}</p>
              <p className="text-xs text-bone-dim">{when(m.created_at)}</p>
            </div>
          ))}
          {status && status !== "rejected" && (
            <form onSubmit={(e) => run(e, (d) => getBrowserClient()?.from("messages").insert({ request_id: id, sender_id: user?.id, body: String(d.get("body")) }))} className="flex gap-3">
              <input name="body" required maxLength={4000} placeholder="Write a message" className={field} />
              <button className={button}>Send</button>
            </form>
          )}
        </section>
        {error && <p className="text-rose-400 text-sm">{error}</p>}
        {deal && (
          <section className={card}>
            <h2 className="font-display text-2xl">{signed ? "Signed agreement" : "Proposed agreement"}</h2>
            <p className="text-xl">₹{Number(deal.amount).toLocaleString("en-IN")}</p>
            <p className="whitespace-pre-wrap">{deal.terms}</p>
            <p className="text-xs text-bone-dim break-all">Fingerprint: {deal.content_hash}</p>
            {signature("Organiser", deal.organizer_name, deal.organizer_signed_at)}
            {signature("Sponsor", deal.sponsor_name, deal.sponsor_signed_at)}
            {!signed && (
              <form onSubmit={(e) => run(e, (d) => getBrowserClient()?.rpc("sign_agreement", { aid: deal.id, p_name: String(d.get("name")) }))} className="space-y-3">
                <label className="flex gap-2 text-sm"><input type="checkbox" required /> I agree to the amount and terms above.</label>
                <input name="name" required minLength={3} placeholder="Type your full name to sign" className={field} />
                <button className={button}>Sign</button>
              </form>
            )}
          </section>
        )}
        {status === "accepted" && !signed && (
          <form onSubmit={(e) => run(e, (d) => getBrowserClient()?.rpc("propose_agreement", { rid: id, p_amount: Number(d.get("amount")), p_terms: String(d.get("terms")) }))} className={card}>
            <h2 className="font-display text-2xl">{deal ? "Propose new terms" : "Propose terms"}</h2>
            <input name="amount" type="number" min="0" step="1" required placeholder="Amount in ₹" className={field} />
            <textarea name="terms" required rows={5} placeholder="What each side will deliver, dates and payment" className={field} />
            <button className={button}>Send for signature</button>
          </form>
        )}
      </main>
    </div>
  );
}
