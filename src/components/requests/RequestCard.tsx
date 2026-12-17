"use client";

import { ArrowUp, ArrowDown } from "lucide-react";
import { formatAmount } from "@/lib/requests";
import type { RequestStatus, SponsorshipRequest } from "@/types";

export const STATUS_STYLES: Record<RequestStatus, string> = {
  pending: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  in_discussion: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  accepted: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  rejected: "border-rose-400/40 bg-rose-400/10 text-rose-300",
};

export const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Pending",
  in_discussion: "In discussion",
  accepted: "Accepted",
  rejected: "Rejected",
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function RequestCard({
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
