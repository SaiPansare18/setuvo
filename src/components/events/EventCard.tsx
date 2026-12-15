"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { MapPin, Users, CalendarDays, ArrowUpRight, Heart } from "lucide-react";
import type { Event, EventCategory } from "@/types";
import { formatINR, formatNumber, formatDate } from "@/lib/utils/format";
import Reveal from "@/components/animations/Reveal";
import DaysBadge from "@/components/events/DaysBadge";
import { getSupabaseClient } from "@/lib/supabase/client";
import {
  addToShortlist,
  removeFromShortlist,
  getShortlistedEventIds,
} from "@/lib/supabase/queries";

const CATEGORY_STYLES: Record<EventCategory, string> = {
  music: "bg-ember/15 text-ember-soft border-ember/30",
  tech: "bg-sky-400/10 text-sky-300 border-sky-400/25",
  sports: "bg-emerald-400/10 text-emerald-300 border-emerald-400/25",
  cultural: "bg-rose-400/10 text-rose-300 border-rose-400/25",
  business: "bg-amber-200/10 text-amber-200 border-amber-200/25",
  food: "bg-orange-400/10 text-orange-300 border-orange-400/25",
};

export default function EventCard({ event, index = 0 }: { event: Event; index?: number }) {
  const [shortlisted, setShortlisted] = useState(false);
  const [loadingShortlist, setLoadingShortlist] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    (async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;
      const ids = await getShortlistedEventIds(userData.user.id);
      if (!cancelled) setShortlisted(ids.has(event.id));
    })().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [event.id]);

  const toggleShortlist = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    setLoadingShortlist(true);
    try {
      if (shortlisted) {
        await removeFromShortlist(userData.user.id, event.id);
      } else {
        await addToShortlist(userData.user.id, event.id);
      }
      setShortlisted(!shortlisted);
    } finally {
      setLoadingShortlist(false);
    }
  }, [shortlisted, event.id]);
  const raised = Math.min(100, Math.round((event.fundingRaised / event.fundingGoal) * 100));

  return (
    <Reveal delay={(index % 3) * 0.08}>
      <Link
        href={`/events/${event.slug}`}
        className="group flex h-full flex-col rounded-2xl border border-ink-line bg-ink-soft p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ember/50"
      >
        <div className="flex items-start justify-between gap-4">
          <span
            className={`rounded-full border px-3 py-1 text-xs capitalize ${CATEGORY_STYLES[event.category]}`}
          >
            {event.category}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-bone-dim">
              <Suspense fallback={formatDate(event.date)}>
                <DaysBadge date={event.date} />
              </Suspense>
            </span>
            <button
              onClick={(e) => {
                e.preventDefault();
                toggleShortlist();
              }}
              disabled={loadingShortlist}
              aria-label={shortlisted ? "Remove from shortlist" : "Add to shortlist"}
              className={`rounded-full border p-2 transition-colors ${
                shortlisted
                  ? "border-ember bg-ember/15 text-ember"
                  : "border-ink-line text-bone-dim hover:border-bone-dim hover:text-bone"
              }`}
            >
              <Heart size={14} fill={shortlisted ? "currentColor" : "none"} />
            </button>
          </div>
        </div>

        <h3 className="font-display mt-5 text-2xl leading-snug group-hover:text-ember-soft transition-colors">
          {event.title}
        </h3>

        <p className="mt-2 text-sm text-bone-dim">{event.organizer}</p>

        <div className="mt-5 space-y-2 text-sm text-bone-dim">
          <p className="flex items-center gap-2">
            <MapPin size={14} className="text-ember" /> {event.city}
          </p>
          <p className="flex items-center gap-2">
            <CalendarDays size={14} className="text-ember" /> {formatDate(event.date)}
          </p>
          <p className="flex items-center gap-2">
            <Users size={14} className="text-ember" /> {formatNumber(event.audience)} expected
          </p>
        </div>

        <div className="mt-auto pt-6">
          <div className="flex items-baseline justify-between text-xs text-bone-dim">
            <span>
              {formatINR(event.fundingRaised)}{" "}
              <span className="text-bone-dim/60">of {formatINR(event.fundingGoal)}</span>
            </span>
            <span>{raised}%</span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink-line">
            <div
              className="h-full rounded-full bg-ember transition-all duration-700"
              style={{ width: `${raised}%` }}
            />
          </div>
          <div className="mt-4 flex items-center gap-1 text-sm font-medium text-ember opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            View sponsorship tiers <ArrowUpRight size={16} />
          </div>
        </div>
      </Link>
    </Reveal>
  );
}
