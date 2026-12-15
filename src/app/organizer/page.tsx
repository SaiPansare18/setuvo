"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Megaphone,
  Inbox,
  TrendingUp,
  Check,
  ArrowRight,
} from "lucide-react";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import Reveal from "@/components/animations/Reveal";
import SmoothScroll from "@/components/animations/SmoothScroll";
import { getSupabaseClient } from "@/lib/supabase/client";
import { createEvent, createTier } from "@/lib/supabase/queries";
import type { EventCategory, OrganizeIntakeInput } from "@/types";

const CATEGORIES: EventCategory[] = [
  "music",
  "tech",
  "sports",
  "cultural",
  "business",
  "food",
];

const BENEFITS = [
  {
    icon: Megaphone,
    title: "Get discovered by brands that fit",
    body: "Sponsors filter by category, city, audience size and budget. Your listing reaches people already looking for what you're running.",
  },
  {
    icon: Inbox,
    title: "One inbox, structured enquiries",
    body: "Every enquiry arrives with the tier, the sponsor's company and a real message — not a cold email asking for your deck.",
  },
  {
    icon: TrendingUp,
    title: "Show your funding story",
    body: "Publish your goal and progress. Sponsors see what's already committed and where they can come in.",
  },
];

function IntakeForm() {
  const [form, setForm] = useState<OrganizeIntakeInput>({
    organizerName: "",
    organizerEmail: "",
    organization: "",
    eventName: "",
    category: "music",
    city: "",
    date: "",
    audience: 0,
    fundingGoal: 0,
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [user, setUser] = useState<{ id: string; email: string; fullName: string } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setAuthChecked(true);
      return;
    }

    // Check initial session
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email || "",
          fullName: data.user.user_metadata?.full_name || "",
        });
      }
      setAuthChecked(true);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || "",
            fullName: session.user.user_metadata?.full_name || "",
          });
        }
        setAuthChecked(true);
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        setAuthChecked(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const set = (key: keyof OrganizeIntakeInput, value: string | number) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const next: Record<string, string> = {};
    if (!form.organizerName.trim()) next.organizerName = "Required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.organizerEmail))
      next.organizerEmail = "Enter a valid email.";
    if (!form.organization.trim()) next.organization = "Required.";
    if (!form.eventName.trim()) next.eventName = "Required.";
    if (!form.city.trim()) next.city = "Required.";
    if (!form.date) next.date = "Pick a date.";
    if (form.audience <= 0) next.audience = "Estimate your audience.";
    if (form.fundingGoal <= 0) next.fundingGoal = "Set a goal.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const supabase = getSupabaseClient();
    if (!supabase) {
      setSubmitError("Not connected to the server. Please refresh and try again.");
      return;
    }
    if (!user) {
      setSubmitError("Please sign in with an organizer account to list your event.");
      return;
    }

    setSending(true);
    try {
      const baseSlug = form.eventName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const slug = `${baseSlug || "event"}-${Date.now().toString(36)}`;

      const event = await createEvent({
        slug,
        title: form.eventName.trim(),
        organizer_id: user.id,
        category: form.category,
        city: form.city.trim(),
        venue: form.organization.trim(),
        date: form.date,
        audience: form.audience,
        description: form.message.trim() || `${form.eventName} in ${form.city}.`,
        funding_goal: form.fundingGoal,
        funding_raised: 0,
        tags: [],
      });
      if (!event) throw new Error("Event creation returned nothing");

      const tierName = "Title Sponsorship";
      await createTier({
        event_id: event.id,
        name: tierName,
        price: Math.max(1, Math.round(form.fundingGoal)),
        perks: [
          "Event titled as presenting partner (Title sponsor)",
          `Brand on all ${form.eventName} banners, posters and digital promos`,
          "Stage shout-outs and on-ground activation space",
          "First right of refusal for the next edition",
        ],
        slots: 1,
      });

      setSent(true);
    } catch (err) {
      console.error("Failed to create event:", err);
      setSubmitError(
        err instanceof Error
          ? `Could not publish your event: ${err.message}`
          : "Could not publish your event. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-ember/40 bg-ember/10 p-8 text-center">
        <Check size={32} className="mx-auto text-ember" />
        <p className="font-display mt-4 text-2xl">Event published.</p>
        <p className="mt-2 text-sm text-bone-dim">
          {form.eventName} is live on the events page with a title sponsorship
          tier at your funding goal. Manage it from{" "}
          <Link href="/dashboard/organizer" className="text-ember-soft underline">
            your dashboard
          </Link>
          .
        </p>
      </div>
    );
  }

  const field =
    "mt-1.5 w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none placeholder:text-bone-dim/60 focus:border-ember";
  const label = "text-xs uppercase tracking-widest text-bone-dim";
  const err = "mt-1 text-xs text-rose-400";

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-2xl border border-ink-line bg-ink-soft p-8"
    >
      <p className="font-display text-2xl">List your event</p>
      <p className="mt-1 text-sm text-bone-dim">
        Takes about five minutes. Review keeps listings credible.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="oName" className={label}>Your name</label>
          <input id="oName" className={field} value={form.organizerName}
            onChange={(e) => set("organizerName", e.target.value)} />
          {errors.organizerName && <p className={err}>{errors.organizerName}</p>}
        </div>
        <div>
          <label htmlFor="oEmail" className={label}>Email</label>
          <input id="oEmail" type="email" className={field} value={form.organizerEmail}
            onChange={(e) => set("organizerEmail", e.target.value)} />
          {errors.organizerEmail && <p className={err}>{errors.organizerEmail}</p>}
        </div>
        <div>
          <label htmlFor="org" className={label}>Organization</label>
          <input id="org" className={field} value={form.organization}
            onChange={(e) => set("organization", e.target.value)} />
          {errors.organization && <p className={err}>{errors.organization}</p>}
        </div>
        <div>
          <label htmlFor="eName" className={label}>Event name</label>
          <input id="eName" className={field} value={form.eventName}
            onChange={(e) => set("eventName", e.target.value)} />
          {errors.eventName && <p className={err}>{errors.eventName}</p>}
        </div>
        <div>
          <label htmlFor="cat" className={label}>Category</label>
          <select id="cat" className={field} value={form.category}
            onChange={(e) => set("category", e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="capitalize">{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="city" className={label}>City</label>
          <input id="city" className={field} value={form.city}
            onChange={(e) => set("city", e.target.value)} />
          {errors.city && <p className={err}>{errors.city}</p>}
        </div>
        <div>
          <label htmlFor="date" className={label}>Date</label>
          <input id="date" type="date" className={field} value={form.date}
            onChange={(e) => set("date", e.target.value)} />
          {errors.date && <p className={err}>{errors.date}</p>}
        </div>
        <div>
          <label htmlFor="aud" className={label}>Expected audience</label>
          <input id="aud" type="number" min={1} className={field} value={form.audience || ""}
            onChange={(e) => set("audience", Number(e.target.value))} />
          {errors.audience && <p className={err}>{errors.audience}</p>}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="goal" className={label}>Funding goal (₹)</label>
          <input id="goal" type="number" min={1} className={field} value={form.fundingGoal || ""}
            onChange={(e) => set("fundingGoal", Number(e.target.value))} />
          {errors.fundingGoal && <p className={err}>{errors.fundingGoal}</p>}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="msg" className={label}>About the event</label>
          <textarea id="msg" rows={4} className={`${field} resize-none`} value={form.message}
            onChange={(e) => set("message", e.target.value)}
            placeholder="What makes this event worth standing behind?" />
        </div>
        <button type="submit" disabled={sending}
          className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-full bg-ember px-6 py-3.5 font-medium text-ink transition-colors hover:bg-ember-soft disabled:opacity-60">
          {sending ? "Publishing…" : "Submit for review"} <ArrowRight size={16} />
        </button>
        {submitError && (
          <p className="sm:col-span-2 text-center text-xs text-rose-400">{submitError}</p>
        )}
        {authChecked && !user && (
          <p className="sm:col-span-2 text-center text-xs text-bone-dim">
            <Link href="/auth" className="text-ember-soft underline">Sign in</Link>{" "}
            with an organizer account to publish — submissions require it.
          </p>
        )}
      </div>
    </form>
  );
}

export default function OrganizerPage() {
  return (
    <>
      <SmoothScroll />
      <Navbar />
      <main className="flex-1 pt-28">
        <div className="mx-auto max-w-7xl px-6 pb-24 lg:px-10">
          <div className="grid gap-16 lg:grid-cols-[1fr_520px]">
            <div>
              <Reveal>
                <p className="text-xs uppercase tracking-[0.3em] text-ember">
                  For organizers
                </p>
                <h1 className="font-display mt-4 text-5xl leading-tight sm:text-6xl">
                  Stop chasing sponsors. Let them find you.
                </h1>
                <p className="mt-6 max-w-xl text-lg text-bone-dim">
                  You&apos;ve booked the venue, locked the artists, sold early
                  tickets. SETUVO handles the part that always comes last and
                  matters most — the money on the banner.
                </p>
              </Reveal>

              <div className="mt-14 space-y-10">
                {BENEFITS.map((b, i) => (
                  <Reveal key={b.title} delay={i * 0.1}>
                    <div className="flex gap-5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-ink-line bg-ink-soft">
                        <b.icon size={22} className="text-ember" />
                      </div>
                      <div>
                        <p className="font-display text-xl">{b.title}</p>
                        <p className="mt-2 text-sm leading-relaxed text-bone-dim">
                          {b.body}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={0.2}>
                <div className="mt-14 rounded-2xl border border-ink-line p-6">
                  <p className="text-sm text-bone-dim">
                    <span className="text-bone">What you&apos;ll need:</span>{" "}
                    event name and dates, expected audience, a funding goal,
                    and the sponsorship tiers you want to offer. No documents
                    to upload at this stage.
                  </p>
                </div>
              </Reveal>
            </div>

            <div className="lg:sticky lg:top-24 lg:self-start">
              <Reveal>
                <IntakeForm />
              </Reveal>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
