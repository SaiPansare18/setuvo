"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { getEvents } from "@/lib/supabase/queries";
import type { Event, EventCategory } from "@/types";
import EventCard from "@/components/events/EventCard";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import SmoothScroll from "@/components/animations/SmoothScroll";

const CATEGORIES: ("all" | EventCategory)[] = [
  "all",
  "music",
  "tech",
  "sports",
  "cultural",
  "business",
  "food",
];

const SORTS = [
  { key: "soon", label: "Soonest first" },
  { key: "progress", label: "Most funded" },
  { key: "audience", label: "Biggest audience" },
] as const;

type SortKey = (typeof SORTS)[number]["key"];

function EventsContent() {
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | EventCategory>(
    (params.get("category") as EventCategory) || "all",
  );
  const [sort, setSort] = useState<SortKey>("soon");
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getEvents()
      .then((rows) => {
        setEvents(rows);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load events:", err);
        setError("Could not load events. Check your connection and refresh.");
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = events.filter((e) => {
      if (category !== "all" && e.category !== category) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.organizer.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    list = [...list].sort((a, b) => {
      if (sort === "soon") return a.date.localeCompare(b.date);
      if (sort === "audience") return b.audience - a.audience;
      return (
        b.fundingRaised / b.fundingGoal - a.fundingRaised / a.fundingGoal
      );
    });

    return list;
  }, [events, query, category, sort]);

  return (
    <main className="flex-1 pt-28">
      <div className="mx-auto max-w-7xl px-6 pb-24 lg:px-10">
        <p className="text-xs uppercase tracking-[0.3em] text-ember">
          Discover
        </p>
        <h1 className="font-display mt-4 text-5xl leading-tight sm:text-6xl">
          Events open for sponsorship.
        </h1>
        <p className="mt-4 max-w-xl text-bone-dim">
          {loading ? "Loading live listings…" : `${events.length} live listings across India. Filter by what your
          brand actually fits.`}
        </p>

        <div className="mt-12 flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-bone-dim"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search events, organizers, cities, tags…"
              aria-label="Search events"
              className="w-full rounded-full border border-ink-line bg-ink-soft py-3.5 pl-12 pr-4 text-sm outline-none transition-colors placeholder:text-bone-dim/60 focus:border-ember"
            />
          </div>
          <div className="flex items-center gap-3">
            <SlidersHorizontal size={16} className="text-bone-dim" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sort events"
              className="rounded-full border border-ink-line bg-ink-soft px-4 py-3 text-sm outline-none focus:border-ember"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full border px-4 py-2 text-sm capitalize transition-colors ${
                category === c
                  ? "border-ember bg-ember text-ink"
                  : "border-ink-line text-bone-dim hover:border-bone-dim hover:text-bone"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-20 rounded-2xl border border-dashed border-ink-line py-20 text-center">
            <p className="font-display text-2xl">Loading events…</p>
          </div>
        ) : error ? (
          <div className="mt-20 rounded-2xl border border-dashed border-ink-line py-20 text-center">
            <p className="font-display text-2xl">Something went wrong.</p>
            <p className="mt-2 text-sm text-bone-dim">{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-20 rounded-2xl border border-dashed border-ink-line py-20 text-center">
            <p className="font-display text-2xl">Nothing matches that yet.</p>
            <p className="mt-2 text-sm text-bone-dim">
              Try a broader search or a different category.
            </p>
          </div>
        ) : (
          <>
            <p className="mt-10 text-sm text-bone-dim">
              {filtered.length} event{filtered.length === 1 ? "" : "s"}
            </p>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((e, i) => (
                <EventCard key={e.id} event={e} index={i} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function EventsPage() {
  return (
    <>
      <SmoothScroll />
      <Navbar />
      <Suspense>
        <EventsContent />
      </Suspense>
      <Footer />
    </>
  );
}
