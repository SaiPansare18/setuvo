"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { RequestStatus, SponsorshipRequest } from "@/types";
import type { Event } from "@/types";
import { getShortlistedEvents, getMyRequests } from "@/lib/supabase/queries";
import { updateRequestStatus } from "@/lib/requests";
import RoleGate from "@/components/auth/RoleGate";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import Reveal from "@/components/animations/Reveal";
import SmoothScroll from "@/components/animations/SmoothScroll";
import RequestCard from "@/components/requests/RequestCard";
import EventCard from "@/components/events/EventCard";
import { useAuth } from "@/lib/supabase/auth-context";

function SponsorDashboard() {
  const { user } = useAuth();
  const [shortlisted, setShortlisted] = useState<Event[]>([]);
  const [requests, setRequests] = useState<SponsorshipRequest[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([getShortlistedEvents(user.id), getMyRequests()])
      .then(([saved, myRequests]) => {
        if (!cancelled) {
          setShortlisted(saved);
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
          Sponsor dashboard
        </p>
        <h1 className="font-display mt-4 text-5xl leading-tight sm:text-6xl">
          Your sponsorships.
        </h1>
        <p className="mt-4 max-w-xl text-bone-dim">
          Your shortlisted events and every enquiry you&apos;ve made to
          organizers, in one place.
        </p>

        <div className="mt-12 flex items-center justify-between">
          <h2 className="font-display text-2xl">
            Shortlisted events ({shortlisted.length})
          </h2>
          <Link
            href="/events"
            className="rounded-full bg-ember px-5 py-2 text-sm text-ink transition-colors hover:bg-ember-soft"
          >
            Browse events
          </Link>
        </div>

        {loaded && shortlisted.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-ink-line py-16 text-center">
            <p className="font-display text-xl">Nothing shortlisted yet.</p>
            <p className="mt-2 text-sm text-bone-dim">
              Save events you like from{" "}
              <Link href="/events" className="text-ember hover:underline">
                the events page
              </Link>{" "}
              to find them here.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {shortlisted.map((e, i) => (
              <EventCard key={e.id} event={e} index={i} />
            ))}
          </div>
        )}

        <h2 className="font-display mt-16 text-2xl">
          My enquiries ({requests.length})
        </h2>
        {loaded && requests.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-ink-line py-16 text-center">
            <p className="font-display text-xl">No enquiries yet.</p>
            <p className="mt-2 text-sm text-bone-dim">
              Open an event and enquire about a tier to start a conversation.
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

export default function SponsorDashboardPage() {
  return (
    <RoleGate allowedRole="sponsor">
      <SmoothScroll />
      <Navbar />
      <SponsorDashboard />
      <Footer />
    </RoleGate>
  );
}
