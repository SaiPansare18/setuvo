"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  CalendarDays,
  Users,
  Building2,
  Check,
  X,
  ArrowLeft,
  Send,
} from "lucide-react";
import { getEventBySlug } from "@/lib/supabase/queries";
import { getBrowserClient } from "@/lib/supabase/client";
import { getMySponsorProfile } from "@/lib/supabase/queries";
import { saveEnquiry } from "@/lib/requests";
import type { Event, SponsorshipTier } from "@/types";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import Reveal from "@/components/animations/Reveal";
import SmoothScroll from "@/components/animations/SmoothScroll";
import DaysBadge from "@/components/events/DaysBadge";
import { formatINR, formatNumber, formatDate } from "@/lib/utils/format";
import { useAuth } from "@/lib/supabase/auth-context";

function EnquiryForm({
  tiers,
  event,
}: {
  tiers: SponsorshipTier[];
  event: { id: string; title: string; organizer: string };
}) {
  const [tierId, setTierId] = useState(tiers[0]?.id ?? "");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getBrowserClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }: { data: { user: import("@supabase/supabase-js").User | null } }) => {
      const user = data.user;
      if (!user) return;
      const meta = user.user_metadata || {};
      if (meta.full_name) setName((n) => n || meta.full_name);
      if (meta.company) setCompany((c) => c || meta.company);
      if (user.email) setEmail((e) => e || user.email!);
      getMySponsorProfile(user.id).then((sp) => {
        if (sp) {
          setName((n) => n || user.user_metadata?.full_name || "");
          setCompany((c) => c || sp.name);
        }
      });
    });
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Your name is required.";
    if (!company.trim()) next.company = "Company is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email.";
    if (message.trim().length < 10) next.message = "Tell the organizer a bit more (10+ characters).";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const supabase = getBrowserClient();
    if (!supabase) {
      setSubmitError("Not connected to the server. Please refresh and try again.");
      return;
    }
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      setSubmitError("Please sign in as a sponsor to send an enquiry.");
      return;
    }
    const sponsorProfile = await getMySponsorProfile(userData.user.id);
    if (!sponsorProfile) {
      setSubmitError("No sponsor profile found. Sign up with the sponsor role first.");
      return;
    }

    setSending(true);
    try {
      await saveEnquiry(
        event,
        {
          eventId: event.id,
          sponsorName: name.trim(),
          sponsorEmail: email.trim(),
          sponsorCompany: company.trim(),
          tierId,
          message: message.trim(),
        },
        { id: userData.user.id, sponsorId: sponsorProfile.id },
      );
      setSent(true);
    } catch (err) {
      console.error("Failed to send enquiry:", err);
      setSubmitError("Could not send your enquiry. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-ember/40 bg-ember/10 p-8 text-center">
        <Check size={32} className="mx-auto text-ember" />
        <p className="font-display mt-4 text-2xl">Enquiry sent.</p>
        <p className="mt-2 text-sm text-bone-dim">
          The organizer will get back to you at {email}. Track it in your{" "}
          <Link href="/requests" className="text-ember-soft underline">
            requests
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-2xl border border-ink-line bg-ink-soft p-8">
      <p className="font-display text-2xl">Request this tier</p>
      <p className="mt-1 text-sm text-bone-dim">
        Goes straight to the organizer with the tier attached.
      </p>

      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="tier" className="text-xs uppercase tracking-widest text-bone-dim">
            Tier
          </label>
          <select
            id="tier"
            value={tierId}
            onChange={(e) => setTierId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none focus:border-ember"
          >
            {tiers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} — {formatINR(t.price)}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="text-xs uppercase tracking-widest text-bone-dim">
              Your name
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none focus:border-ember"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-400">{errors.name}</p>
            )}
          </div>
          <div>
            <label htmlFor="company" className="text-xs uppercase tracking-widest text-bone-dim">
              Company
            </label>
            <input
              id="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none focus:border-ember"
            />
            {errors.company && (
              <p className="mt-1 text-xs text-rose-400">{errors.company}</p>
            )}
          </div>
        </div>
        <div>
          <label htmlFor="email" className="text-xs uppercase tracking-widest text-bone-dim">
            Work email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none focus:border-ember"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-400">{errors.email}</p>
          )}
        </div>
        <div>
          <label htmlFor="message" className="text-xs uppercase tracking-widest text-bone-dim">
            Message
          </label>
          <textarea
            id="message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="What you're looking for from this partnership…"
            className="mt-1.5 w-full resize-none rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none placeholder:text-bone-dim/60 focus:border-ember"
          />
          {errors.message && (
            <p className="mt-1 text-xs text-rose-400">{errors.message}</p>
          )}
        </div>
        <button
          type="submit"
          disabled={sending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ember px-6 py-3.5 font-medium text-ink transition-colors hover:bg-ember-soft disabled:opacity-60"
        >
          <Send size={16} /> {sending ? "Sending…" : "Send enquiry"}
        </button>
        {submitError && (
          <p className="text-center text-xs text-rose-400">{submitError}</p>
        )}
      </div>
    </form>
  );
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-10 w-10 animate-pulse rounded-full border border-ink-line bg-ink-soft" />
        </div>
      }
    >
      <EventDetailContent params={params} />
    </Suspense>
  );
}

function EventDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { role } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getEventBySlug(slug)
      .then((e) => {
        if (!cancelled) {
          setEvent(e);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to load event:", err);
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="flex flex-1 items-center justify-center pt-24">
          <div className="h-10 w-10 animate-pulse rounded-full border border-ink-line bg-ink-soft" />
        </main>
        <Footer />
      </>
    );
  }

  if (!event) {
    return (
      <>
        <Navbar />
        <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pt-24 text-center">
          <p className="font-display text-5xl">Event not found.</p>
          <p className="text-bone-dim">It may have been delisted.</p>
          <Link
            href="/events"
            className="inline-flex items-center gap-2 rounded-full border border-ink-line px-6 py-3 text-sm hover:border-bone-dim"
          >
            <ArrowLeft size={16} /> Back to all events
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  const raised = Math.min(
    100,
    Math.round((event.fundingRaised / event.fundingGoal) * 100),
  );
  const openTiers = event.tiers.filter((t) => t.slotsTaken < t.slots);

  return (
    <>
      <SmoothScroll />
      <Navbar />
      <main className="flex-1 pt-28">
        <div className="mx-auto max-w-7xl px-6 pb-24 lg:px-10">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-sm text-bone-dim transition-colors hover:text-bone"
          >
            <ArrowLeft size={16} /> All events
          </Link>

          <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_420px]">
            <div>
              <Reveal>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-ember/30 bg-ember/15 px-3 py-1 text-xs capitalize text-ember-soft">
                    {event.category}
                  </span>
                  <span className="text-xs text-bone-dim">
                    <Suspense fallback={formatDate(event.date)}>
                      <DaysBadge date={event.date} />
                    </Suspense>
                  </span>
                </div>
                <h1 className="font-display mt-6 text-5xl leading-tight sm:text-6xl">
                  {event.title}
                </h1>
                <p className="mt-4 flex items-center gap-2 text-bone-dim">
                  <Building2 size={16} className="text-ember" /> Organized by{" "}
                  {event.organizer}
                </p>
              </Reveal>

              <Reveal delay={0.1}>
                <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    { icon: MapPin, label: "City", value: event.city },
                    {
                      icon: CalendarDays,
                      label: "Starts",
                      value: formatDate(event.date),
                    },
                    {
                      icon: Users,
                      label: "Audience",
                      value: `${formatNumber(event.audience)}+`,
                    },
                    {
                      icon: Check,
                      label: "Funded",
                      value: `${raised}%`,
                    },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-2xl border border-ink-line bg-ink-soft p-4"
                    >
                      <s.icon size={16} className="text-ember" />
                      <p className="mt-3 text-xs uppercase tracking-widest text-bone-dim">
                        {s.label}
                      </p>
                      <p className="mt-1 text-sm font-medium">{s.value}</p>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.15}>
                <div className="mt-10">
                  <div className="flex items-baseline justify-between text-sm">
                    <span>
                      <span className="font-display text-2xl">
                        {formatINR(event.fundingRaised)}
                      </span>{" "}
                      <span className="text-bone-dim">
                        raised of {formatINR(event.fundingGoal)}
                      </span>
                    </span>
                    <span className="text-ember">{raised}%</span>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-line">
                    <div
                      className="h-full rounded-full bg-ember"
                      style={{ width: `${raised}%` }}
                    />
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.2}>
                <p className="mt-10 text-lg leading-relaxed text-bone-dim">
                  {event.description}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {event.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-ink-soft px-3 py-1 text-xs text-bone-dim"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.25}>
                <h2 className="font-display mt-16 text-3xl">Sponsorship tiers</h2>
                <div className="mt-6 space-y-4">
                  {event.tiers.map((tier) => {
                    const left = tier.slots - tier.slotsTaken;
                    const full = left === 0;
                    return (
                      <div
                        key={tier.id}
                        className={`rounded-2xl border p-6 transition-colors ${
                          full
                            ? "border-ink-line bg-ink-soft/50 opacity-60"
                            : "border-ink-line bg-ink-soft hover:border-ember/40"
                        }`}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="font-display text-xl">{tier.name}</p>
                          <p className="font-display text-2xl text-ember">
                            {formatINR(tier.price)}
                          </p>
                        </div>
                        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                          {tier.perks.map((p) => (
                            <li
                              key={p}
                              className="flex items-start gap-2 text-sm text-bone-dim"
                            >
                              <Check size={15} className="mt-0.5 shrink-0 text-ember" />
                              {p}
                            </li>
                          ))}
                        </ul>
                        <p className="mt-4 flex items-center gap-2 text-xs">
                          {full ? (
                            <span className="flex items-center gap-1 text-rose-400">
                              <X size={13} /> Sold out
                            </span>
                          ) : (
                            <span className="text-bone-dim">
                              {left} of {tier.slots} slots left
                            </span>
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </Reveal>
            </div>

            <div className="lg:sticky lg:top-24 lg:self-start">
              {role && role !== "sponsor" ? (
                <div className="rounded-2xl border border-dashed border-ink-line p-8 text-center">
                  <p className="font-display text-xl">Sponsors only.</p>
                  <p className="mt-2 text-sm text-bone-dim">
                    Sign in as a sponsor to enquire about {event.title}&apos;s
                    tiers.
                  </p>
                  <Link
                    href="/auth"
                    className="mt-6 inline-block rounded-full bg-ember px-6 py-2.5 text-sm text-ink transition-colors hover:bg-ember-soft"
                  >
                    Sign in
                  </Link>
                </div>
              ) : openTiers.length > 0 ? (
                <EnquiryForm
                  tiers={openTiers}
                  event={{
                    id: event.id,
                    title: event.title,
                    organizer: event.organizer,
                  }}
                />
              ) : (
                <div className="rounded-2xl border border-ink-line bg-ink-soft p-8 text-center">
                  <p className="font-display text-xl">All tiers are taken.</p>
                  <p className="mt-2 text-sm text-bone-dim">
                    Follow the organizer for their next edition.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
