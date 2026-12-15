"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Filter, Target, Clock, ShieldCheck, ArrowUpRight } from "lucide-react";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import Reveal from "@/components/animations/Reveal";
import SmoothScroll from "@/components/animations/SmoothScroll";
import EventCard from "@/components/events/EventCard";
import { getEvents } from "@/lib/supabase/queries";
import { formatINR } from "@/lib/utils/format";
import type { Event, EventCategory } from "@/types";

const CATEGORIES: EventCategory[] = [
  "music",
  "tech",
  "sports",
  "cultural",
  "business",
  "food",
];

const PILLARS = [
  {
    icon: Filter,
    title: "Filter to the shortlist in minutes",
    body: "Category, city, audience size, funding stage. Skip the cold outreach entirely — the events are already listed and described.",
  },
  {
    icon: Target,
    title: "See tiers before you talk",
    body: "Every listing publishes its sponsorship tiers with prices, perks and remaining slots. No gatekeeping, no 'let's hop on a call' just to learn the number.",
  },
  {
    icon: Clock,
    title: "Enquiries that get answered",
    body: "Organizers on SETUVO are actively looking for backers. Your enquiry lands in a structured inbox, not a spam folder.",
  },
  {
    icon: ShieldCheck,
    title: "Verified listings only",
    body: "Events go through review before they appear. What you see is a real event with real dates.",
  },
];

export default function SponsorPage() {
  const [category, setCategory] = useState<EventCategory | "all">("all");
  const [maxBudget, setMaxBudget] = useState<number | "">("");
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEvents()
      .then((rows) => {
        setEvents(rows);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load events:", err);
        setLoading(false);
      });
  }, []);

  const minTierPrice = useMemo(() => {
    const prices = events.flatMap((e) => e.tiers.map((t) => t.price)).filter((p) => p > 0);
    return prices.length ? Math.min(...prices) : 0;
  }, [events]);

  const matches = useMemo(() => {
    return events
      .filter((e) => e.status === "live")
      .filter((e) => category === "all" || e.category === category)
      .filter((e) => {
        if (maxBudget === "" || maxBudget <= 0) return true;
        return e.tiers.some((t) => t.price <= maxBudget && t.slotsTaken < t.slots);
      })
      .sort((a, b) => b.audience - a.audience);
  }, [events, category, maxBudget]);

  return (
    <>
      <SmoothScroll />
      <Navbar />
      <main className="flex-1 pt-28">
        <div className="mx-auto max-w-7xl px-6 pb-24 lg:px-10">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.3em] text-ember">
              For sponsors
            </p>
            <h1 className="font-display mt-4 max-w-3xl text-5xl leading-tight sm:text-6xl">
              Find events worth your logo.
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-bone-dim">
              Browse verified listings with published tiers, real dates and
              live funding progress. Enquire on the tier that fits and hear
              back from the organizer directly.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.08}>
                <div className="h-full rounded-2xl border border-ink-line bg-ink-soft p-6">
                  <p.icon size={20} className="text-ember" />
                  <p className="font-display mt-4 text-lg leading-snug">
                    {p.title}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-bone-dim">
                    {p.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-20">
            <div className="flex flex-col gap-6 border-b border-ink-line pb-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="font-display text-3xl">Live opportunities</p>
                <p className="mt-1 text-sm text-bone-dim">
                  {matches.length} event{matches.length === 1 ? "" : "s"}
                  {" "}open for sponsorship
                </p>
              </div>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                <div>
                  <label
                    htmlFor="sCat"
                    className="text-xs uppercase tracking-widest text-bone-dim"
                  >
                    Category
                  </label>
                  <select
                    id="sCat"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as EventCategory | "all")
                    }
                    className="mt-1.5 rounded-xl border border-ink-line bg-ink px-4 py-2.5 text-sm capitalize outline-none focus:border-ember"
                  >
                    <option value="all">All categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="sBudget"
                    className="text-xs uppercase tracking-widest text-bone-dim"
                  >
                    Max per tier (₹)
                  </label>
                  <input
                    id="sBudget"
                    type="number"
                    min={0}
                    placeholder="Any"
                    value={maxBudget}
                    onChange={(e) =>
                      setMaxBudget(
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-ink-line bg-ink px-4 py-2.5 text-sm outline-none placeholder:text-bone-dim/60 focus:border-ember sm:w-44"
                  />
                </div>
              </div>
            </div>

            {loading ? (
              <div className="mt-16 rounded-2xl border border-dashed border-ink-line p-16 text-center">
                <p className="font-display text-2xl">Loading opportunities…</p>
              </div>
            ) : matches.length === 0 ? (
              <div className="mt-16 rounded-2xl border border-dashed border-ink-line p-16 text-center">
                <p className="font-display text-2xl">Nothing matches yet.</p>
                <p className="mt-2 text-sm text-bone-dim">
                  Loosen the budget or category — new events are listed weekly.
                </p>
              </div>
            ) : (
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {matches.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}
          </div>

          <Reveal>
            <div className="mt-24 flex flex-col items-start justify-between gap-6 rounded-3xl border border-ink-line bg-ink-soft p-10 lg:flex-row lg:items-center">
              <div>
                <p className="font-display text-3xl">
                  Ready to put your brand on stage?
                </p>
                <p className="mt-2 max-w-xl text-sm text-bone-dim">
                  Create a sponsor account to save shortlists and track
                  enquiries across events.
                  {minTierPrice > 0 &&
                    ` Tiers start as low as ${formatINR(minTierPrice)}.`}
                </p>
              </div>
              <Link
                href="/auth?mode=signup"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ember px-7 py-3.5 font-medium text-ink transition-colors hover:bg-ember-soft"
              >
                Create sponsor account <ArrowUpRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </main>
      <Footer />
    </>
  );
}
