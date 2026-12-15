"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Inbox,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import {
  getRequests,
  updateRequestStatus,
  formatAmount,
} from "@/lib/requests";
import type { RequestStatus, SponsorshipRequest } from "@/types";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import Reveal from "@/components/animations/Reveal";
import SmoothScroll from "@/components/animations/SmoothScroll";

const STATUS_TABS: ("all" | RequestStatus)[] = [
  "all",
  "pending",
  "in_discussion",
  "accepted",
  "rejected",
];

const STATUS_STYLES: Record<RequestStatus, string> = {
  pending: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  in_discussion: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  accepted: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  rejected: "border-rose-400/40 bg-rose-400/10 text-rose-300",
};

const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Pending",
  in_discussion: "In discussion",
  accepted: "Accepted",
  rejected: "Rejected",
};

const DIRECTION_FILTERS = [
  { key: "all", label: "All", icon: Inbox },
  { key: "organizer_to_sponsor", label: "Sent by organizers", icon: ArrowUpRight },
  { key: "sponsor_to_organizer", label: "Received from sponsors", icon: ArrowDownLeft },
] as const;

type DirectionFilter = (typeof DIRECTION_FILTERS)[number]["key"];

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function RequestCard({
  request,
  onStatus,
}: {
  request: SponsorshipRequest;
  onStatus: (id: string, status: RequestStatus) => void;
}) {
  const outgoing = request.direction === "organizer_to_sponsor";

  return (
    <div className="rounded-2xl border border-ink-line bg-ink-soft p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${
            outgoing ? "text-ember-soft border-ember/30 bg-ember/15" : "text-bone border-ink-line bg-ink"
          }`}
        >
          {outgoing ? (
            <>
              <ArrowUp size={12} /> Sent to sponsor
            </>
          ) : (
            <>
              <ArrowDown size={12} /> From sponsor
            </>
          )}
        </span>
        <span
          className={`rounded-full border px-3 py-1 text-xs ${STATUS_STYLES[request.status]}`}
        >
          {STATUS_LABELS[request.status]}
        </span>
      </div>

      <p className="font-display mt-4 text-xl">
        {outgoing
          ? `${request.sponsorName} — ${request.eventName}`
          : `${request.sponsorName} → ${request.eventName}`}
      </p>
      <p className="mt-1 text-sm text-bone-dim">
        {outgoing ? (
          <>
            You requested{" "}
            <span className="text-bone">{formatAmount(request.proposedAmount)}</span>{" "}
            from {request.sponsorName}
          </>
        ) : (
          <>
            {request.initiatorName} enquired
            {request.tierName ? ` about the ${request.tierName} tier` : ""} for{" "}
            {request.eventName}
          </>
        )}
      </p>

      {request.requirements && (
        <p className="mt-3 text-sm text-bone-dim">
          <span className="text-bone">Requirements:</span> {request.requirements}
        </p>
      )}
      <p className="mt-3 rounded-xl bg-ink p-4 text-sm text-bone-dim">
        “{request.message}”
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-bone-dim">
        <span>
          Raised by {request.initiatorName} · {formatDate(request.createdAt)}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="text-bone-dim">Update status:</span>
          <select
            value={request.status}
            onChange={(e) =>
              onStatus(request.id, e.target.value as RequestStatus)
            }
            aria-label="Update request status"
            className="rounded-full border border-ink-line bg-ink px-3 py-1.5 text-xs text-bone outline-none focus:border-ember"
          >
            <option value="pending">Pending</option>
            <option value="in_discussion">In discussion</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </span>
      </div>
    </div>
  );
}

function RequestsContent() {
  const [requests, setRequests] = useState<SponsorshipRequest[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [statusTab, setStatusTab] = useState<"all" | RequestStatus>("all");
  const [direction, setDirection] = useState<DirectionFilter>("all");

  useEffect(() => {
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
