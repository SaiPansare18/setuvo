"use client";

import { getSupabaseClient } from "./supabase/client";
import type {
  EnquiryInput,
  OrganizerProposalInput,
  RequestStatus,
  SponsorshipRequest,
} from "@/types";

// Row type kept local; queries.ts owns the canonical mapping but this module
// is imported by pages that insert + read requests directly.
interface RequestRow {
  id: string;
  direction: "organizer_to_sponsor" | "sponsor_to_organizer";
  initiator_role?: "organizer" | "sponsor" | null;
  initiator_name: string;
  initiator_email: string;
  sponsor_id: string | null;
  sponsor_name: string;
  event_id: string | null;
  event_name: string;
  organizer_name: string;
  proposed_amount: number | null;
  requirements: string | null;
  tier_name: string | null;
  message: string;
  status: RequestStatus;
  created_at: string;
}

function toRequest(r: RequestRow): SponsorshipRequest {
  return {
    id: r.id,
    direction: r.direction,
    initiatorRole:
      r.initiator_role || (r.direction === "organizer_to_sponsor" ? "organizer" : "sponsor"),
    initiatorName: r.initiator_name,
    initiatorEmail: r.initiator_email,
    sponsorId: r.sponsor_id ?? "",
    sponsorName: r.sponsor_name,
    eventId: r.event_id ?? undefined,
    eventName: r.event_name,
    organizerName: r.organizer_name,
    proposedAmount: r.proposed_amount ?? undefined,
    requirements: r.requirements ?? undefined,
    tierName: r.tier_name ?? undefined,
    message: r.message,
    status: r.status,
    createdAt: r.created_at,
  };
}

export async function getRequests(): Promise<SponsorshipRequest[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("sponsorship_requests")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return [];
  return ((data || []) as RequestRow[]).map(toRequest);
}

// Organizer reaches out to a sponsor. Requires an authenticated user —
// RLS only allows inserting rows where initiator_id = auth.uid().
export async function saveRequest(
  input: OrganizerProposalInput,
  initiatorId: string,
): Promise<SponsorshipRequest | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("sponsorship_requests")
    .insert({
      direction: "organizer_to_sponsor",
      initiator_role: "organizer",
      initiator_id: initiatorId,
      initiator_name: input.organizerName,
      initiator_email: input.organizerEmail,
      sponsor_id: input.sponsorId,
      sponsor_name: input.sponsorName,
      event_id: input.eventId,
      event_name: input.eventName,
      organizer_name: input.organizerName,
      proposed_amount: input.proposedAmount,
      requirements: input.requirements,
      message: input.message,
      status: "pending",
    })
    .select()
    .single();
  if (error) throw error;
  return toRequest(data as RequestRow);
}

// Sponsor enquiry from an event detail page. Requires an authenticated user
// with a sponsor profile (RLS: sponsor_id must be the user's own sponsor row).
export async function saveEnquiry(
  event: { id: string; title: string; organizer: string },
  input: EnquiryInput,
  initiator: { id: string; sponsorId: string },
): Promise<SponsorshipRequest | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("sponsorship_requests")
    .insert({
      direction: "sponsor_to_organizer",
      initiator_role: "sponsor",
      initiator_id: initiator.id,
      initiator_name: input.sponsorName,
      initiator_email: input.sponsorEmail,
      sponsor_id: initiator.sponsorId,
      sponsor_name: input.sponsorCompany,
      event_id: event.id,
      event_name: event.title,
      organizer_name: event.organizer,
      tier_name: input.tierId || undefined,
      message: input.message,
      status: "pending",
    })
    .select()
    .single();
  if (error) throw error;
  return toRequest(data as RequestRow);
}

export async function updateRequestStatus(id: string, status: RequestStatus): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  const { error } = await supabase
    .from("sponsorship_requests")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export function formatAmount(amount?: number): string {
  if (amount === undefined || Number.isNaN(amount)) return "—";
  return `₹${amount.toLocaleString("en-IN")}`;
}
