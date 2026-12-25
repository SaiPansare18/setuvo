"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/navigation/Navbar";
import { getBrowserClient } from "@/lib/supabase/client";

type Row = { id: string; name: string; email: string; phone: string; college: string; team_name: string | null; members: { name: string; email: string }[]; status: string; answers?: Record<string, string> };
const field = "rounded-2xl border border-ink-line bg-ink px-4 py-3 text-bone";

export default function ManagePage() {
  const { id } = useParams<{ id: string }>();
  const [rows, setRows] = useState<Row[]>([]);
  const [waiting, setWaiting] = useState(0);
  const [settings, setSettings] = useState<{ reg_mode: string; max_team: number } | null>(null);
  const [message, setMessage] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const db = getBrowserClient();
    if (!db) return;
    db.from("events").select("reg_mode, max_team").eq("id", id).single()
      .then(({ data }) => setSettings(data as { reg_mode: string; max_team: number }));
    db.from("registrations").select("*").eq("event_id", id).order("seq")
      .then(({ data }) => setRows((data ?? []) as Row[]));
    db.rpc("waiting_count", { eid: id }).then(({ data }) => setWaiting(Number(data ?? 0)));
  }, [id, version]);

  async function decide(row: string, status: string) {
    const result = await getBrowserClient()?.from("registrations").update({ status }).eq("id", row).select("id");
    setMessage(result?.data?.length ? "" : result?.error?.message ?? "Only the event owner can do this.");
    setVersion((v) => v + 1);
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const result = await getBrowserClient()?.from("events")
      .update({ reg_mode: String(data.get("mode")), max_team: Number(data.get("max")) }).eq("id", id).select("id");
    setMessage(result?.data?.length ? "Settings saved." : result?.error?.message ?? "Only the event owner can do this.");
  }

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 pt-32 pb-20 space-y-4">
        <h1 className="font-display text-4xl">Registrations</h1>
        {settings && (
          <form onSubmit={save} className="flex flex-wrap items-center gap-3">
            <select name="mode" defaultValue={settings.reg_mode} className={field}>
              <option value="individual">Individuals</option>
              <option value="team">Teams</option>
            </select>
            <label className="text-sm text-bone-dim">Max team size <input name="max" type="number" min="2" max="20" defaultValue={settings.max_team} className={`${field} w-24`} /></label>
            <button className="rounded-full bg-ember px-5 py-2 text-sm font-medium text-ink">Save</button>
          </form>
        )}
        {message && <p className="text-sm text-bone-dim">{message}</p>}
        {waiting > 0 && <p className="rounded-2xl border border-ember/40 p-5 text-ember">{waiting} more registrations waiting. Upgrade to view.</p>}
        {rows.map((r) => (
          <div key={r.id} className="rounded-2xl border border-ink-line bg-ink-soft p-5 space-y-1">
            <h2 className="font-display text-lg">{r.team_name || r.name} <span className="text-sm text-ember">{r.status}</span></h2>
            <p className="text-sm text-bone-dim">{r.name} • {r.email} • {r.phone} • {r.college}</p>
            {r.members.map((m) => <p key={m.email} className="text-sm text-bone-dim">{m.name} • {m.email}</p>)}
            {Object.entries(r.answers ?? {}).map(([q, a]) => <p key={q} className="text-sm">{q}: {a}</p>)}
            <div className="flex gap-4 pt-2 text-sm">
              <button onClick={() => decide(r.id, "approved")} className="text-ember">Approve</button>
              <button onClick={() => decide(r.id, "rejected")} className="text-rose-400">Reject</button>
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}
