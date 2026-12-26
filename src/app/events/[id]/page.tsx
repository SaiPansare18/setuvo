"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "@/components/navigation/Navbar";
import { useAuth } from "@/lib/supabase/auth-context";
import { getBrowserClient } from "@/lib/supabase/client";

type Question = { label: string; type: string; options: string; required: boolean };
type Detail = { title: string; subtitle: string; category: string; city: string; venue: string; date: string; start_time: string; description: string; status: string; organizer_id: string; reg_mode: string; max_team: number; faq: { q: string; a: string }[]; questions: Question[] };
const box = "rounded-3xl border border-ink-line bg-ink-soft p-6";
const field = "w-full rounded-2xl border border-ink-line bg-ink px-4 py-3 text-bone outline-none focus:border-ember";
const main = "rounded-2xl bg-ember px-6 py-3 font-medium text-ink shadow-lg shadow-ember/20 transition-transform hover:scale-[1.02]";

export default function EventPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [event, setEvent] = useState<Detail | null>(null);
  const [brand, setBrand] = useState<{ id: string; name: string } | null>(null);
  const [tab, setTab] = useState("About");
  const [now, setNow] = useState(0);
  const [members, setMembers] = useState<number[]>([]);
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const userId = user?.id;

  useEffect(() => {
    const db = getBrowserClient();
    if (!db) return;
    db.from("events").select("*").eq("id", id).single().then(({ data, error }) => {
      if (error) setNote("Event not found.");
      else setEvent(data as Detail);
    });
    const timer = setInterval(() => setNow(Date.now()), 1000);
    if (userId) {
      db.from("registrations").select("status").eq("event_id", id).eq("user_id", userId).limit(1)
        .then(({ data }) => setStatus((data?.[0] as { status: string } | undefined)?.status ?? ""));
      Promise.all([db.rpc("is_active_sponsor"), db.from("sponsors").select("id, name").eq("user_id", userId).limit(1)])
        .then(([a, s]) => setBrand(a.data === true ? ((s.data?.[0] as { id: string; name: string }) ?? null) : null));
    }
    return () => clearInterval(timer);
  }, [id, userId]);

  async function register(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const db = getBrowserClient();
    if (!db || !userId || !event) return;
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const { error } = await db.from("registrations").insert({
      event_id: id, user_id: userId, name: get("name"), email: user?.email ?? "", phone: get("phone"), college: get("college"),
      team_name: get("team"), members: members.map((m) => ({ name: get(`n${m}`), email: get(`e${m}`) })),
      answers: Object.fromEntries(event.questions.map((q, i) => [q.label, get(`q${i}`)])),
    });
    setNote(error?.message ?? "");
    if (!error) setStatus("pending");
  }

  async function offer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const db = getBrowserClient();
    if (!db || !userId || !brand || !event) return;
    const { error } = await db.from("sponsorship_requests").insert({
      direction: "sponsor_to_organizer", initiator_role: "sponsor", initiator_id: userId, initiator_name: brand.name,
      initiator_email: "", sponsor_id: brand.id, sponsor_name: brand.name, event_id: id, event_name: event.title,
      organizer_name: "Organiser", message: String(new FormData(form).get("message")).trim(),
    });
    setNote(error ? error.message : "Offer sent.");
    if (!error) form.reset();
  }

  const left = event && now ? Math.max(0, Date.parse(`${event.date}T${event.start_time}+05:30`) - now) / 1000 : 0;
  const own = event?.organizer_id === userId;
  const clock = [["D", left / 86400], ["H", (left / 3600) % 24], ["M", (left / 60) % 60], ["S", left % 60]] as const;

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 pt-32 pb-20 space-y-6">
        {note && <p className="text-sm text-ember">{note}</p>}
        {event && (
          <>
            <motion.section initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="rounded-3xl border border-ink-line bg-gradient-to-br from-ember/30 via-ink-soft to-ink p-10 sm:p-16">
              <p className="text-sm text-ember uppercase tracking-widest">{event.category}</p>
              <h1 className="font-display text-5xl sm:text-7xl">{event.title}</h1>
              <p className="text-bone-dim mt-2">{event.subtitle}</p>
              <div className="flex gap-2 mt-6">
                {clock.map(([unit, n]) => (
                  <div key={unit} className="w-16 rounded-xl border border-ink-line bg-ink/60 py-2 text-center">
                    <p className="font-display text-2xl text-ember">{Math.floor(n)}</p>
                    <p className="text-xs text-bone-dim">{unit}</p>
                  </div>
                ))}
              </div>
            </motion.section>
            <div className="grid lg:grid-cols-[1fr_20rem] gap-6 items-start">
              <div className="space-y-4">
                <div className="flex gap-2 rounded-full bg-ink-soft p-1.5">
                  {["About", "FAQ", "Register"].map((t) => (
                    <button key={t} onClick={() => setTab(t)} className={`relative rounded-full px-5 py-2 text-sm ${tab === t ? "text-ink" : "text-bone-dim"}`}>
                      {tab === t && <motion.span layoutId="eventTab" className="absolute inset-0 rounded-full bg-ember" />}
                      <span className="relative">{t}</span>
                    </button>
                  ))}
                </div>
                <AnimatePresence mode="wait">
                  <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className={box}>
                    {tab === "About" && <p className="whitespace-pre-wrap">{event.description}</p>}
                    {tab === "FAQ" && (event.faq.length ? event.faq.map((f) => (
                      <details key={f.q} className="border-b border-ink-line py-3"><summary className="cursor-pointer">{f.q}</summary><p className="pt-2 text-bone-dim">{f.a}</p></details>
                    )) : <p className="text-bone-dim">No questions yet.</p>)}
                    {tab === "Register" && (status ? <p>Your registration is <span className="text-ember">{status}</span>.</p>
                      : !user ? <Link href="/auth" className={main}>Sign in to register</Link>
                      : own ? <p className="text-bone-dim">You are hosting this event.</p> : (
                      <form onSubmit={register} className="space-y-3">
                        <input name="name" required placeholder="Full name" className={field} />
                        <input readOnly value={user.email ?? ""} aria-label="Email" className={`${field} text-bone-dim`} />
                        <input name="phone" type="tel" required placeholder="Phone" className={field} />
                        <input name="college" required placeholder="College" className={field} />
                        {event.questions.map((q, i) => (
                          <label key={q.label} className="block text-sm text-bone-dim">{q.label}{q.required && " *"}
                            {q.type === "long" ? <textarea name={`q${i}`} required={q.required} className={field} />
                              : q.type === "dropdown" ? <select name={`q${i}`} required={q.required} className={field}><option value="">Select</option>{q.options.split(",").map((o) => <option key={o}>{o.trim()}</option>)}</select>
                              : <input name={`q${i}`} required={q.required} className={field} />}
                          </label>
                        ))}
                        {event.reg_mode === "team" && (
                          <>
                            <input name="team" required placeholder="Team name" className={field} />
                            {members.map((m, i) => (
                              <motion.div key={m} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="flex flex-wrap gap-2">
                                <input name={`n${m}`} required placeholder={`Member ${i + 2} name`} className={field} />
                                <input name={`e${m}`} type="email" required placeholder="Email" className={field} />
                                <button type="button" onClick={() => setMembers(members.filter((x) => x !== m))} className="text-sm text-rose-400">Remove</button>
                              </motion.div>
                            ))}
                            {members.length + 1 < event.max_team && <button type="button" onClick={() => setMembers([...members, (members.at(-1) ?? 0) + 1])} className="text-sm text-ember">+ Add member</button>}
                            <label className="flex gap-2 text-sm"><input type="checkbox" required /> My teammates agreed to share their details.</label>
                          </>
                        )}
                        <button className={`${main} w-full`}>Apply now</button>
                      </form>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>
              <aside className={`${box} space-y-4`}>
                {user && !own && <Link href={`/events/${id}/pass`} className="block text-center text-ember">My pass</Link>}
                {own ? (
                  <>
                    <Link href={`/events/${id}/edit`} className={`${main} block text-center`}>Edit event page</Link>
                    <Link href={`/events/${id}/manage`} className="block text-center text-ember">Manage registrations</Link>
                  </>
                ) : <button onClick={() => setTab("Register")} className={`${main} w-full`}>Apply now →</button>}
                <p className="text-sm text-bone-dim">{event.reg_mode === "team" ? `Teams of up to ${event.max_team}` : "Individual entry"}</p>
                <p>{event.date} • {event.start_time.slice(0, 5)} IST</p>
                <p className="text-bone-dim">{event.venue}, {event.city}</p>
                <a className="text-sm text-ember" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue}, ${event.city}`)}`}>Open in Maps</a>
              </aside>
            </div>
            {brand && !own && event.status === "live" && (
              <form onSubmit={offer} className={`${box} space-y-3`}>
                <h2 className="font-display text-2xl">Offer to sponsor as {brand.name}</h2>
                <textarea name="message" required placeholder="What can you offer?" className={field} />
                <button className={main}>Send offer</button>
              </form>
            )}
          </>
        )}
      </main>
    </div>
  );
}
