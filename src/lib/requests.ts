"use client";

import type {
  EnquiryInput,
  OrganizerProposalInput,
  RequestStatus,
  SponsorshipRequest,
} from "@/types";

const STORAGE_KEY = "setuvo.requests.v1";

function seedRequests(): SponsorshipRequest[] {
  const now = Date.now();
  const daysAgo = (d: number) =>
    new Date(now - d * 24 * 60 * 60 * 1000).toISOString();

  return [
    {
      id: "req-101",
      direction: "sponsor_to_organizer",
      initiatorRole: "sponsor",
      initiatorName: "Aarav Mehta",
      initiatorEmail: "aarav@pulsefit.in",
      sponsorId: "",
      sponsorName: "PulseFit Active",
      eventId: "evt-003",
      eventName: "Monsoon Music Trail",
      organizerName: "Trailhead Experiences",
      tierName: "Chill Zone Partner",
      message:
        "We'd love to set up the branded recovery lounge with sampling at the riverside venue. Can we discuss activation details?",
      status: "in_discussion",
      createdAt: daysAgo(6),
    },
    {
      id: "req-102",
      direction: "sponsor_to_organizer",
      initiatorRole: "sponsor",
      initiatorName: "Nikhil Rao",
      initiatorEmail: "nikhil@cloudstack.dev",
      sponsorId: "",
      sponsorName: "CloudStack Labs",
      eventId: "evt-002",
      eventName: "DevPulse — 36 Hour Hackathon",
      organizerName: "Pulse Tech Community",
      tierName: "Track Sponsor",
      message:
        "Interested in owning the AI track with mentor placement and branded prizes.",
      status: "pending",
      createdAt: daysAgo(2),
    },
    {
      id: "req-103",
      direction: "sponsor_to_organizer",
      initiatorRole: "sponsor",
      initiatorName: "Meera Kulkarni",
      initiatorEmail: "meera@brewco.in",
      sponsorId: "",
      sponsorName: "BrewCo Specialty",
      eventId: "evt-010",
      eventName: "Brew & Story Fest",
      organizerName: "Third Space Media",
      tierName: "Brew Partner",
      message: "Requesting the brew bar naming slot for our single-origin line.",
      status: "accepted",
      createdAt: daysAgo(14),
    },
    {
      id: "req-201",
      direction: "organizer_to_sponsor",
      initiatorRole: "organizer",
      initiatorName: "Dhruv Group of Institutions",
      initiatorEmail: "sponsorships@dhruv.edu.in",
      sponsorId: "spn_redbull",
      sponsorName: "Red Bull",
      eventId: "evt-001",
      eventName: "Dhruv Night Fest 2026",
      organizerName: "Dhruv Group of Institutions",
      requirements: "Street dance battle arena with judging panel and DJ console",
      proposedAmount: 500000,
      message:
        "Our fest draws 12,000+ students over three days. We'd love Red Bull to power our dance arena with the Wings Team.",
      status: "pending",
      createdAt: daysAgo(1),
    },
  ];
}

export function getRequests(): SponsorshipRequest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = seedRequests();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw) as SponsorshipRequest[];
  } catch {
    return seedRequests();
  }
}

function persist(requests: SponsorshipRequest[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

export function saveRequest(input: OrganizerProposalInput): SponsorshipRequest {
  const request: SponsorshipRequest = {
    id: `req-${Date.now()}`,
    direction: "organizer_to_sponsor",
    initiatorRole: "organizer",
    initiatorName: input.organizerName,
    initiatorEmail: input.organizerEmail,
    sponsorId: input.sponsorId,
    sponsorName: input.sponsorName,
    eventId: undefined,
    eventName: input.eventName,
    organizerName: input.organizerName,
    proposedAmount: input.proposedAmount,
    requirements: input.requirements,
    message: input.message,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  persist([request, ...getRequests()]);
  return request;
}

export function saveEnquiry(
  event: { id: string; title: string; organizer: string },
  input: EnquiryInput,
): SponsorshipRequest {
  const request: SponsorshipRequest = {
    id: `req-${Date.now()}`,
    direction: "sponsor_to_organizer",
    initiatorRole: "sponsor",
    initiatorName: input.sponsorName,
    initiatorEmail: input.sponsorEmail,
    sponsorId: "",
    sponsorName: input.sponsorCompany,
    eventId: event.id,
    eventName: event.title,
    organizerName: event.organizer,
    tierName: input.tierId,
    message: input.message,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  persist([request, ...getRequests()]);
  return request;
}

export function updateRequestStatus(id: string, status: RequestStatus) {
  const requests = getRequests().map((r) =>
    r.id === id ? { ...r, status } : r,
  );
  persist(requests);
}

export function formatAmount(amount?: number): string {
  if (amount === undefined || Number.isNaN(amount)) return "—";
  return `₹${amount.toLocaleString("en-IN")}`;
}
