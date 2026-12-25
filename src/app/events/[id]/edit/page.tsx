"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Navbar from "@/components/navigation/Navbar";
import { getBrowserClient } from "@/lib/supabase/client";

type Question = { label: string; type: string; options: string; required: boolean };
type Form = { title: string; subtitle: string; description: string; venue: string; city: string; date: string; start_time: string; reg_mode: string; max_team: number; faq: { q: string; a: string }[]; questions: Question[] };
const field = "w-full rounded-2xl border border-ink-line bg-ink px-4 py-3 text-bone outline-none focus:border-ember";
const box = "rounded-3xl border border-ink-line bg-ink-soft p-6 space-y-3";
const keys = "title, subtitle, description, venue, city, date, start_time, reg_mode, max_team, faq, questions";

export default function EditPage() {
  const { id } = useParams<{ id: string }>();
  const [form, setForm] = useState<Form | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getBrowserClient()?.from("events").select(keys).eq("id", id).single()
      .then(({ data, error }) => {
        if (error) setMessage(error.message);
        else setForm(data as Form);
      });
  }, [id]);

  const set = (patch: Partial<Form>) => setForm((f) => f && { ...f, ...patch });
  const setQuestion = (i: number, patch: Partial<Question>) =>
    set({ questions: form!.questions.map((q, n) => (n === i ? { ...q, ...patch } : q)) });
  const setFaq = (i: number, patch: { q?: string; a?: string }) =>
    set({ faq: form!.faq.map((f, n) => (n === i ? { ...f, ...patch } : f)) });

  async function save() {
    const result = await getBrowserClient()?.from("events").update(form!).eq("id", id).select("id");
    setMessage(result?.data?.length ? "Saved." : result?.error?.message ?? "Only the event owner can edit this.");
  }

  return (
    <div className="min-h-screen bg-ink text-bone">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 pt-32 pb-20 grid lg:grid-cols-2 gap-6 items-start">
        {!form ? <p className="text-bone-dim">{message || "Loading…"}</p> : (
          <>
            <div className="space-y-4">
              <section className={box}>
                <h2 className="font-display text-2xl">Details</h2>
                {(["title", "subtitle", "venue", "city"] as const).map((k) => (
                  <input key={k} value={form[k]} onChange={(e) => set({ [k]: e.target.value })} placeholder={k} aria-label={k} className={field} />
                ))}
                <input type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} aria-label="Date" className={field} />
                <input type="time" value={form.start_time} onChange={(e) => set({ start_time: e.target.value })} aria-label="Start time" className={field} />
                <textarea rows={5} value={form.description} onChange={(e) => set({ description: e.target.value })} aria-label="About" className={field} />
              </section>
              <section className={box}>
                <h2 className="font-display text-2xl">Registration form</h2>
                <select value={form.reg_mode} onChange={(e) => set({ reg_mode: e.target.value })} className={field}>
                  <option value="individual">Individuals</option>
                  <option value="team">Teams</option>
                </select>
                {form.reg_mode === "team" && <input type="number" min={2} max={20} value={form.max_team} onChange={(e) => set({ max_team: Number(e.target.value) })} aria-label="Max team size" className={field} />}
                {form.questions.map((q, i) => (
                  <div key={i} className="space-y-2 rounded-2xl border border-ink-line p-3">
                    <input value={q.label} onChange={(e) => setQuestion(i, { label: e.target.value })} placeholder="Question" className={field} />
                    <select value={q.type} onChange={(e) => setQuestion(i, { type: e.target.value })} className={field}>
                      <option value="short">Short text</option><option value="long">Long text</option><option value="dropdown">Dropdown</option>
                    </select>
                    {q.type === "dropdown" && <input value={q.options} onChange={(e) => setQuestion(i, { options: e.target.value })} placeholder="Options, separated by commas" className={field} />}
                    <label className="flex gap-2 text-sm"><input type="checkbox" checked={q.required} onChange={(e) => setQuestion(i, { required: e.target.checked })} /> Required</label>
                    <button onClick={() => set({ questions: form.questions.filter((_, n) => n !== i) })} className="text-sm text-rose-400">Remove</button>
                  </div>
                ))}
                <button onClick={() => set({ questions: [...form.questions, { label: "", type: "short", options: "", required: false }] })} className="text-ember">+ Add question</button>
              </section>
              <section className={box}>
                <h2 className="font-display text-2xl">FAQ</h2>
                {form.faq.map((f, i) => (
                  <div key={i} className="space-y-2">
                    <input value={f.q} onChange={(e) => setFaq(i, { q: e.target.value })} placeholder="Question" className={field} />
                    <textarea value={f.a} onChange={(e) => setFaq(i, { a: e.target.value })} placeholder="Answer" className={field} />
                    <button onClick={() => set({ faq: form.faq.filter((_, n) => n !== i) })} className="text-sm text-rose-400">Remove</button>
                  </div>
                ))}
                <button onClick={() => set({ faq: [...form.faq, { q: "", a: "" }] })} className="text-ember">+ Add FAQ</button>
              </section>
            </div>
            <div className="space-y-4 lg:sticky lg:top-28">
              <div className="flex items-center gap-4">
                <button onClick={save} className="rounded-2xl bg-ember px-6 py-3 font-medium text-ink">Save changes</button>
                <Link href={`/events/${id}`} className="text-ember">View page</Link>
                <span className="text-sm text-bone-dim">{message}</span>
              </div>
              <section className={`${box} bg-gradient-to-br from-ember/20`}>
                <p className="text-xs text-bone-dim">Live preview</p>
                <h1 className="font-display text-4xl">{form.title}</h1>
                <p className="text-bone-dim">{form.subtitle}</p>
                <p className="text-sm">{form.date} • {form.start_time.slice(0, 5)} • {form.venue}, {form.city}</p>
                <p className="whitespace-pre-wrap text-sm">{form.description}</p>
                {form.questions.map((q, i) => <p key={i} className="rounded-xl border border-ink-line p-3 text-sm text-bone-dim">{q.label || "New question"}{q.required && " *"}</p>)}
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
