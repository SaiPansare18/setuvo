"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Event, RequestStatus, SponsorshipRequest } from "@/types";
import { getMyEvents, setEventStatus, getMyRequests } from "@/lib/supabase/queries";
import { updateRequestStatus } from "@/lib/requests";
import RoleGate from "@/components/auth/RoleGate";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import Reveal from "@/components/animations/Reveal";
import SmoothScroll from "@/components/animations/SmoothScroll";
import RequestCard, { STATUS_LABELS } from "@/components/requests/RequestCard";
import { useAuth } from "@/lib/supabase/auth-context";
import { formatDate, formatINR } from "@/lib/utils/format";

const EVENT_STATUS_STYLES: Record<Event["status"], string> = {
  draft: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  live: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  closed: "border-rose-400/40 bg-rose-400/10 text-rose-300",
};

function EventRow({
  event,
  onStatus,
}: {
  event: Event;
  onStatus: (id: string, status: Event["status"]) => void;
}) {
  return (
    <div className="rounded-2xl border border-ink-line bg-ink-soft p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className={`rounded-full border px-3 py-1 text-xs capitalize ${EVENT_STATUS_STYLES[event.status]}`}
        >
          {event.status}
        </span>
        <span className="inline-flex items-center gap-2 text-xs text-bone-dim">
          <span>Status:</span>
          <select
            value={event.status}
            onChange={(e) =>
              onStatus(event.id, e.target.value as Event["status"])
            }
            aria-label="Update event status"
            className="rounded-full border border-ink-line bg-ink px-3 py-1.5 text-xs text-bone outline-none focus:border-ember"
          >
            <option value="draft">Draft</option>
            <option value="live">Live</option>
            <option value="closed">Closed</option>
          </select>
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
        <Link href={`/events/${event.slug}`} className="font-display text-xl hover:text-ember transition-colors">
          {event.title}
        </Link>
        <span className="text-xs text-bone-dim">{formatDate(event.date)}</span>
      </div>
      <p className="mt-1 text-sm text-bone-dim">
        {event.city} · {event.tiers.length} tier{event.tiers.length === 1 ? "" : "s"} ·{" "}
        {formatINR(event.fundingRaised)} raised of {formatINR(event.fundingGoal)}
      </p>
    </div>
  );
}

function OrganizerDashboard() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [requests, setRequests] = useState<SponsorshipRequest[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([getMyEvents(user.id), getMyRequests()])
      .then(([myEvents, myRequests]) => {
        if (!cancelled) {
          setEvents(myEvents);
          setRequests(myRequests);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleEventStatus = async (id: string, status: Event["status"]) => {
    const prev = events;
    setEvents((es) => es.map((e) => (e.id === id ? { ...e, status } : e)));
    try {
      await setEventStatus(id, status);
    } catch {
      setEvents(prev);
    }
  };

  const handleRequestStatus = async (id: string, status: RequestStatus) => {
    const prev = requests;
    setRequests((rs) => rs.map((r) => (r.id === id ? { ...r, status } : r)));
    try {
      await updateRequestStatus(id, status);
    } catch {
      setRequests(prev);
    }
  };

  return (
    <main className="flex-1 pt-28">
      <div className="mx-auto max-w-5xl px-6 pb-24 lg:px-10">
        <p className="text-xs uppercase tracking-[0.3em] text-ember">
          Organizer dashboard
        </p>
        <h1 className="font-display mt-4 text-5xl leading-tight sm:text-6xl">
          Your events.
        </h1>
        <p className="mt-4 max-w-xl text-bone-dim">
          Manage the events you&apos;ve listed and track every sponsorship
          request in one place.
        </p>

        <div className="mt-12 flex items-center justify-between">
          <h2 className="font-display text-2xl">My events ({events.length})</h2>
          <Link
            href="/organizer"
            className="rounded-full bg-ember px-5 py-2 text-sm text-ink transition-colors hover:bg-ember-soft"
          >
            Add event
          </Link>
        </div>

        {loaded && events.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-ink-line py-16 text-center">
            <p className="font-display text-xl">No events listed yet.</p>
            <p className="mt-2 text-sm text-bone-dim">
              Use{" "}
              <Link href="/organizer" className="text-ember hover:underline">
                the intake form
              </Link>{" "}
              to list your first event.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {events.map((e, i) => (
              <Reveal key={e.id} delay={i * 0.05}>
                <EventRow event={e} onStatus={handleEventStatus} />
              </Reveal>
            ))}
          </div>
        )}

        <h2 className="font-display mt-16 text-2xl">
          My requests ({requests.length})
        </h2>
        {loaded && requests.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-ink-line py-16 text-center">
            <p className="font-display text-xl">No requests yet.</p>
            <p className="mt-2 text-sm text-bone-dim">
              Reach out to brands via{" "}
              <Link href="/sponsors" className="text-ember hover:underline">
                Discover Sponsors
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {requests.map((r, i) => (
              <Reveal key={r.id} delay={i * 0.05}>
                <RequestCard request={r} onStatus={handleRequestStatus} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function OrganizerDashboardPage() {
  return (
    <RoleGate allowedRole="organizer">
      <SmoothScroll />
      <Navbar />
      <OrganizerDashboard />
      <Footer />
    </RoleGate>
  );
}
