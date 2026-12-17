"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Inbox,
} from "lucide-react";
import {
  getRequests,
  updateRequestStatus,
} from "@/lib/requests";
import type { RequestStatus, SponsorshipRequest } from "@/types";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import Reveal from "@/components/animations/Reveal";
import SmoothScroll from "@/components/animations/SmoothScroll";
import RequestCard, { STATUS_LABELS } from "@/components/requests/RequestCard";
import { useAuth } from "@/lib/supabase/auth-context";

const STATUS_TABS: ("all" | RequestStatus)[] = [
  "all",
  "pending",
  "in_discussion",
  "accepted",
  "rejected",
];

const DIRECTION_FILTERS = [
  { key: "all", label: "All", icon: Inbox },
  { key: "organizer_to_sponsor", label: "Sent by organizers", icon: ArrowUpRight },
  { key: "sponsor_to_organizer", label: "Received from sponsors", icon: ArrowDownLeft },
] as const;

type DirectionFilter = (typeof DIRECTION_FILTERS)[number]["key"];

function RequestsContent() {
  const { user, loading: authLoading } = useAuth();
  const [requests, setRequests] = useState<SponsorshipRequest[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [statusTab, setStatusTab] = useState<"all" | RequestStatus>("all");
  const [direction, setDirection] = useState<DirectionFilter>("all");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    getRequests()
      .then((rows) => {
        if (!cancelled) {
          setRequests(rows);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    return requests
      .filter((r) => statusTab === "all" || r.status === statusTab)
      .filter(
        (r) =>
          direction === "all" ||
          (direction === "organizer_to_sponsor" &&
            r.direction === "organizer_to_sponsor") ||
          (direction === "sponsor_to_organizer" &&
            r.direction === "sponsor_to_organizer"),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [requests, statusTab, direction]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: requests.length };
    for (const s of ["pending", "in_discussion", "accepted", "rejected"]) {
      c[s] = requests.filter((r) => r.status === s).length;
    }
    return c;
  }, [requests]);

  const handleStatus = async (id: string, status: RequestStatus) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r)),
    );
    try {
      await updateRequestStatus(id, status);
    } catch {
      // revert on failure
      setRequests((prev) =>
        prev.map((r) =>
          r.id === id
            ? { ...r, status: requests.find((x) => x.id === id)!.status }
            : r,
        ),
      );
    }
  };

  if (authLoading) {
    return (
      <main className="flex-1 flex items-center justify-center pt-28">
        <div className="h-8 w-8 animate-pulse rounded-full bg-ember" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex-1 pt-28">
        <div className="mx-auto max-w-5xl px-6 pb-24 lg:px-10">
          <div className="mt-10 rounded-2xl border border-dashed border-ink-line py-20 text-center">
            <p className="font-display text-2xl">Sign in to see your requests.</p>
            <p className="mt-2 text-sm text-bone-dim">
              Your sponsorship deals are private to your account.
            </p>
            <Link
              href="/auth"
              className="mt-6 inline-block rounded-full bg-ember px-6 py-2.5 text-sm text-ink hover:bg-ember-soft transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 pt-28">
      <div className="mx-auto max-w-5xl px-6 pb-24 lg:px-10">
        <p className="text-xs uppercase tracking-[0.3em] text-ember">
          Marketplace activity
        </p>
        <h1 className="font-display mt-4 text-5xl leading-tight sm:text-6xl">
          Sponsorship requests.
        </h1>
        <p className="mt-4 max-w-xl text-bone-dim">
          Every deal in one place — requests you&apos;ve sent to sponsors and
          enquiries organizers have received from brands.
        </p>

        <div className="mt-10 flex flex-wrap gap-2">
          {DIRECTION_FILTERS.map((d) => (
            <button
              key={d.key}
              onClick={() => setDirection(d.key)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors ${
                direction === d.key
                  ? "border-ember bg-ember text-ink"
                  : "border-ink-line text-bone-dim hover:border-bone-dim hover:text-bone"
              }`}
            >
              <d.icon size={14} />
              {d.label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {STATUS_TABS.map((s) => (
            <button
              key={s}
              onClick={() => setStatusTab(s)}
              className={`rounded-full border px-4 py-2 text-sm capitalize transition-colors ${
                statusTab === s
                  ? "border-bone bg-bone text-ink"
                  : "border-ink-line text-bone-dim hover:border-bone-dim hover:text-bone"
              }`}
            >
              {s === "all" ? "All statuses" : STATUS_LABELS[s]} ({counts[s] ?? 0})
            </button>
          ))}
        </div>

        {loaded && filtered.length === 0 ? (
          <div className="mt-16 rounded-2xl border border-dashed border-ink-line py-20 text-center">
            <p className="font-display text-2xl">No requests here yet.</p>
            <p className="mt-2 text-sm text-bone-dim">
              Explore{" "}
              <Link href="/events" className="text-ember hover:underline">
                events
              </Link>{" "}
              as a sponsor, or{" "}
              <Link href="/sponsors" className="text-ember hover:underline">
                discover sponsors
              </Link>{" "}
              as an organizer to start one.
            </p>
          </div>
        ) : (
          <div className="mt-10 space-y-4">
            {filtered.map((r, i) => (
              <Reveal key={r.id} delay={i * 0.05}>
                <RequestCard request={r} onStatus={handleStatus} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function RequestsPage() {
  return (
    <>
      <SmoothScroll />
      <Navbar />
      <RequestsContent />
      <Footer />
    </>
  );
}
