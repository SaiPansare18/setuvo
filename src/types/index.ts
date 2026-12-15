export type EventCategory =
  | "music"
  | "tech"
  | "sports"
  | "cultural"
  | "business"
  | "food";

export type EventStatus = "draft" | "live" | "closed";

export interface SponsorshipTier {
  id: string;
  name: string;
  price: number;
  currency: string;
  perks: string[];
  slots: number;
  slotsTaken: number;
}

export interface Event {
  id: string;
  slug: string;
  title: string;
  organizer: string;
  organizerId: string;
  category: EventCategory;
  city: string;
  venue: string;
  date: string;
  endDate?: string;
  audience: number;
  description: string;
  image: string;
  status: EventStatus;
  fundingGoal: number;
  fundingRaised: number;
  tiers: SponsorshipTier[];
  tags: string[];
}

export interface EnquiryInput {
  eventId: string;
  sponsorName: string;
  sponsorEmail: string;
  sponsorCompany: string;
  tierId: string;
  message: string;
}

export interface OrganizeIntakeInput {
  organizerName: string;
  organizerEmail: string;
  organization: string;
  eventName: string;
  category: EventCategory;
  city: string;
  date: string;
  audience: number;
  fundingGoal: number;
  message: string;
}

export type AuthMode = "signin" | "signup" | "organizer" | "sponsor";

export interface SponsorOpportunity {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
  budgetRange: string;
}

export interface Sponsor {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  industry: string;
  description: string;
  opportunities: SponsorOpportunity[];
  focusCategories: EventCategory[];
  minAudience: number;
  typicalTicketSize: string;
  criteria: string[];
  tags: string[];
}

export type RequestStatus =
  | "pending"
  | "in_discussion"
  | "accepted"
  | "rejected";

export type RequestDirection = "organizer_to_sponsor" | "sponsor_to_organizer";

export interface SponsorshipRequest {
  id: string;
  direction: RequestDirection;
  initiatorRole: "organizer" | "sponsor";
  initiatorName: string;
  initiatorEmail: string;
  sponsorId: string;
  sponsorName: string;
  eventId?: string;
  eventName: string;
  organizerName: string;
  proposedAmount?: number;
  requirements?: string;
  tierName?: string;
  message: string;
  status: RequestStatus;
  createdAt: string;
}

export interface OrganizerProposalInput {
  sponsorId: string;
  sponsorName: string;
  organizerName: string;
  organizerEmail: string;
  eventId?: string;
  eventName: string;
  eventCity: string;
  eventDate: string;
  expectedAudience: number;
  requirements: string;
  proposedAmount: number;
  message: string;
}
