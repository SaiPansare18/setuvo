"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Info } from "lucide-react";
import { demoSponsors } from "@/data/demo-sponsors";
import type { EventCategory } from "@/types";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import Reveal from "@/components/animations/Reveal";
import SmoothScroll from "@/components/animations/SmoothScroll";

const FILTERS: ("all" | EventCategory)[] = [
  "all",
  "music",
  "tech",
  "sports",
  "cultural",
  "business",
  "food",
];

function SponsorsContent() {
  const [filter, setFilter] = useState<"all" | EventCategory>("all");

  const filtered = demoSponsors.filter((s) =>
    filter === "all" || s.focusCategories.includes(filter)
  );

  return (
    <main className="flex-1 pt-28">
      <div className="mx-auto max-w-7xl px-6 pb-24 lg:px-10">
        <p className="text-xs uppercase tracking-[0.3em] text-ember">
          For organizers
        </p>
        <h1 className="font-display mt-4 text-5xl leading-tight sm:text-6xl">
          Discover sponsors.
        </h1>
        <p className="mt-4 max-w-xl text-bone-dim">
          Browse brands actively open to sponsorship conversations, see what
          they fund, and approach them directly with your event.
        </p>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-ink-line bg-ink-soft p-4">
          <Info size={16} className="mt-0.5 shrink-0 text-ember" />
          <p className="text-sm text-bone-dim">
            Demonstration listings — these brands are shown to illustrate how
            organizer-initiated sponsorship works on Setuvo. They are not
            confirmed partners yet.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {FILTERS.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`rounded-full border px-4 py-2 text-sm capitalize transition-colors ${
                filter === c
                  ? "border-ember bg-ember text-ink"
                  : "border-ink-line text-bone-dim hover:border-bone-dim hover:text-bone"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-20 rounded-2xl border border-dashed border-ink-line py-20 text-center">
            <p className="font-display text-2xl">No sponsors match that.</p>
            <p className="mt-2 text-sm text-bone-dim">
              Try a different category filter.
            </p>
          </div>
        ) : (
          <>
            <p className="mt-10 text-sm text-bone-dim">
              {filtered.length} sponsor{filtered.length === 1 ? "" : "s"}
            </p>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((s, i) => (
                <Reveal key={s.id} delay={i * 0.06}>
                  <Link
                    href={`/sponsors/${s.slug}`}
                    className="group flex h-full flex-col rounded-2xl border border-ink-line bg-ink-soft p-6 transition-colors hover:border-ember/40"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ember/15 font-display text-lg text-ember">
                        {s.name
                          .split(" ")
                          .map((w) => w[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <ArrowUpRight
                        size={18}
                        className="text-bone-dim transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember"
                      />
                    </div>
                    <p className="font-display mt-5 text-2xl">{s.name}</p>
                    <p className="mt-1 text-xs uppercase tracking-widest text-ember-soft">
                      {s.industry}
                    </p>
                    <p className="mt-3 line-clamp-3 text-sm text-bone-dim">
                      {s.tagline}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {s.tags.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="rounded-full bg-ink px-3 py-1 text-xs text-bone-dim"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="mt-6 border-t border-ink-line pt-4 text-xs text-bone-dim">
                      <p>
                        Typical range{" "}
                        <span className="text-bone">{s.typicalTicketSize}</span>
                      </p>
                      <p className="mt-1">
                        Min audience{" "}
                        <span className="text-bone">
                          {s.minAudience.toLocaleString("en-IN")}
                        </span>
                      </p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function SponsorsPage() {
  return (
    <>
      <SmoothScroll />
      <Navbar />
      <SponsorsContent />
      <Footer />
    </>
  );
}
