"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/navigation/Navbar";
import { getBrowserClient } from "@/lib/supabase/client";

type Invite = { id: string; email: string; company: string; expires_at: string; activated_at: string | null; revoked_at: string | null };
const field = "rounded-2xl border border-ink-line bg-ink px-4 py-3 text-bone outline-none focus:border-ember";

export default function InvitesPage() {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [now, setNow] = useState(0);

  // The database only returns other people's invites to the super admin
  useEffect(() => {
    getBrowserClient()?.from("sponsor_invites").select("*").order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else { setNow(Date.now()); setInvites((data ?? []) as Invite[]); }
      });
  }, [version]);

  const done = ({ error }: { error: { message: string } | null }) => {
    setError(error?.message ?? "");
    setVersion((v) => v + 1);
  };

  function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    getBrowserClient()?.from("sponsor_invites")
      .insert({ email: String(data.get("email")).trim().toLowerCase(), company: String(data.get("company")).trim() })
      .then((result) => { done(result); if (!result.error) form.reset(); });
  }

  const revoke = (id: string) =>
    getBrowserClient()?.from("sponsor_invites").update({ revoked_at: new Date().toISOString() }).eq("id", id).then(done);

  const status = (i: Invite) =>
    i.revoked_at ? "Revoked" : i.activated_at ? "Active" : Date.parse(i.expires_at) < now ? "Expired" : "Waiting for sign-in";

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 pt-32 pb-20 space-y-6">
        <h1 className="font-display text-4xl">Sponsor invites</h1>
        <form onSubmit={add} className="flex flex-wrap gap-3">
          <input name="email" type="email" required placeholder="Google email" className={field} />
          <input name="company" required placeholder="Company" className={field} />
          <button className="rounded-full bg-ember px-6 py-3 font-medium text-ink hover:bg-ember-soft">Invite</button>
        </form>
        {error && <p className="text-rose-400 text-sm">{error}</p>}
        {invites.map((i) => (
          <div key={i.id} className="flex items-center justify-between gap-4 rounded-2xl border border-ink-line bg-ink-soft p-5">
            <div>
              <p className="font-display text-lg">{i.company}</p>
              <p className="text-sm text-bone-dim">{i.email} • {status(i)}</p>
            </div>
            {!i.revoked_at && (
              <button onClick={() => revoke(i.id)} className="text-sm text-rose-400">Revoke</button>
            )}
          </div>
        ))}
      </main>
    </div>
  );
}
