"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/navigation/Navbar";
import { useAuth } from "@/lib/supabase/auth-context";
import { getBrowserClient } from "@/lib/supabase/client";

const field = "w-full rounded-2xl border border-ink-line bg-ink px-4 py-3 text-bone outline-none focus:border-ember";

export default function RegisterPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [event, setEvent] = useState<{ title: string; reg_mode: string; max_team: number } | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const userId = user?.id;

  useEffect(() => {
    const db = getBrowserClient();
    if (!db) return;
    db.from("events").select("title, reg_mode, max_team").eq("id", id).single()
      .then(({ data }) => setEvent(data as { title: string; reg_mode: string; max_team: number }));
    if (userId) db.from("registrations").select("status").eq("event_id", id).eq("user_id", userId).limit(1)
      .then(({ data }) => setStatus((data?.[0] as { status: string } | undefined)?.status ?? ""));
  }, [id, userId]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const db = getBrowserClient();
    if (!db || !userId) return setError("Sign in to register.");
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const members = get("members").split("\n").filter((l) => l.trim()).map((l) => {
      const [name, email] = l.split(",").map((x) => x.trim());
      return { name, email };
    });
    if (members.some((m) => !m.name || !m.email?.includes("@"))) return setError("Write each member as: Name, email");
    const { error } = await db.from("registrations").insert({
      event_id: id, user_id: userId, name: get("name"), email: user?.email ?? "", phone: get("phone"),
      college: get("college"), team_name: get("team"), members,
    });
    if (error) setError(error.message);
    else setStatus("pending");
  }

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-xl mx-auto px-6 pt-32 pb-20">
        {status ? (
          <p className="rounded-2xl border border-ink-line bg-ink-soft p-8">Your registration is <span className="text-ember">{status}</span>.</p>
        ) : event && (
          <form onSubmit={submit} className="rounded-2xl border border-ink-line bg-ink-soft p-8 space-y-4">
            <h1 className="font-display text-3xl">Register for {event.title}</h1>
            <input name="name" required placeholder="Your name" className={field} />
            <input name="phone" type="tel" required placeholder="Phone" className={field} />
            <input name="college" required placeholder="College" className={field} />
            {event.reg_mode === "team" && (
              <>
                <input name="team" required placeholder="Team name" className={field} />
                <textarea name="members" rows={4} placeholder={`Other members, one per line: Name, email (team of up to ${event.max_team})`} className={field} />
              </>
            )}
            <p className="text-xs text-bone-dim">These details are shared with the event organiser.</p>
            {error && <p className="text-rose-400 text-sm">{error}</p>}
            <button className="w-full rounded-full bg-ember py-3 font-medium text-ink hover:bg-ember-soft">Register</button>
          </form>
        )}
      </main>
    </div>
  );
}
