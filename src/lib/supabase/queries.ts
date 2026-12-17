import {
  getBrowserClient,
  createServerSupabaseClient,
  createServiceRoleClient,
} from './client'
import type {
  Event,
  SponsorshipTier,
  SponsorshipRequest,
  Sponsor,
  SponsorOpportunity,
  EventCategory,
  RequestDirection,
  RequestStatus,
} from '@/types'

interface EventRow {
  id: string
  slug: string
  title: string
  organizer_id: string
  category: EventCategory
  city: string
  venue: string | null
  date: string
  end_date: string | null
  audience: number
  description: string | null
  image: string | null
  status: Event['status']
  funding_goal: number | null
  funding_raised: number | null
  tags: string[] | null
  organizer_profile?: { full_name: string } | null
}

interface TierRow {
  id: string
  event_id: string
  name: string
  price: number | string | null
  currency: string
  perks: string[] | string | null
  slots: number | null
  slots_taken: number | null
}

interface SponsorRow {
  id: string
  slug: string
  name: string
  tagline: string | null
  industry: string | null
  description: string | null
  opportunities: SponsorOpportunity[] | null
  focus_categories: EventCategory[] | null
  min_audience: number | null
  typical_ticket_size: string | null
  criteria: string[] | null
  tags: string[] | null
}

interface RequestRow {
  id: string
  direction: RequestDirection
  initiator_role?: 'organizer' | 'sponsor' | null
  initiator_name: string
  initiator_email: string
  sponsor_id: string | null
  sponsor_name: string
  event_id: string | null
  event_name: string
  organizer_name: string
  proposed_amount: number | null
  requirements: string | null
  tier_name: string | null
  message: string
  status: RequestStatus
  created_at: string
}

const num = (v: number | string | null | undefined, fallback = 0): number => {
  if (v === null || v === undefined) return fallback
  const n = typeof v === 'number' ? v : parseFloat(v)
  return Number.isFinite(n) ? n : fallback
}

const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : [])

function toTier(row: TierRow): SponsorshipTier {
  return {
    id: row.id,
    name: row.name,
    price: num(row.price),
    currency: row.currency || 'INR',
    perks: strArr(row.perks),
    slots: num(row.slots),
    slotsTaken: num(row.slots_taken),
  }
}

function toEvent(row: EventRow, tiers: TierRow[] = []): Event {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    organizer: row.organizer_profile?.full_name || row.organizer_id,
    organizerId: row.organizer_id,
    category: row.category,
    city: row.city,
    venue: row.venue || '',
    date: row.date,
    endDate: row.end_date || undefined,
    audience: num(row.audience),
    description: row.description || '',
    image: row.image || '',
    status: row.status,
    fundingGoal: num(row.funding_goal),
    fundingRaised: num(row.funding_raised),
    tiers: tiers.map(toTier),
    tags: strArr(row.tags),
  }
}

function toSponsor(row: SponsorRow): Sponsor {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline || '',
    industry: row.industry || '',
    description: row.description || '',
    opportunities: Array.isArray(row.opportunities) ? row.opportunities : [],
    focusCategories: strArr(row.focus_categories) as EventCategory[],
    minAudience: num(row.min_audience),
    typicalTicketSize: row.typical_ticket_size || '',
    criteria: strArr(row.criteria),
    tags: strArr(row.tags),
  }
}

function toRequest(row: RequestRow): SponsorshipRequest {
  return {
    id: row.id,
    direction: row.direction,
    initiatorRole:
      row.initiator_role || (row.direction === 'organizer_to_sponsor' ? 'organizer' : 'sponsor'),
    initiatorName: row.initiator_name,
    initiatorEmail: row.initiator_email,
    sponsorId: row.sponsor_id || '',
    sponsorName: row.sponsor_name,
    eventId: row.event_id || undefined,
    eventName: row.event_name,
    organizerName: row.organizer_name,
    proposedAmount: row.proposed_amount ?? undefined,
    requirements: row.requirements || undefined,
    tierName: row.tier_name || undefined,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  }
}

const EVENT_SELECT = '*, organizer_profile:profiles(full_name)'

async function fetchTiersFor(eventIds: string[]): Promise<Map<string, TierRow[]>> {
  const supabase = getBrowserClient()
  const map = new Map<string, TierRow[]>()
  if (!supabase || !eventIds.length) return map
  const { data, error } = await supabase
    .from('sponsorship_tiers')
    .select('*')
    .in('event_id', eventIds)
    .order('price', { ascending: true })
  if (error) return map
  for (const row of (data || []) as TierRow[]) {
    const list = map.get(row.event_id) || []
    list.push(row)
    map.set(row.event_id, list)
  }
  return map
}

// ============================================
// Public read functions (browser/client-safe)
// ============================================

export async function getEvents(): Promise<Event[]> {
  const supabase = getBrowserClient()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_SELECT)
    .eq('status', 'live')
    .order('date', { ascending: true })
  if (error) throw error
  const rows = (data || []) as EventRow[]
  const tiers = await fetchTiersFor(rows.map((r) => r.id))
  return rows.map((r) => toEvent(r, tiers.get(r.id) || []))
}

export async function getEventBySlug(slug: string): Promise<Event | null> {
  const supabase = getBrowserClient()
  if (!supabase) return null
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_SELECT)
    .eq('slug', slug)
    .maybeSingle()
  if (error || !data) return null
  const row = data as EventRow
  const tiers = await fetchTiersFor([row.id])
  return toEvent(row, tiers.get(row.id) || [])
}

export async function getTiersByEvent(eventId: string): Promise<SponsorshipTier[]> {
  const supabase = getBrowserClient()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('sponsorship_tiers')
    .select('*')
    .eq('event_id', eventId)
    .order('price', { ascending: true })
  if (error) throw error
  return ((data || []) as TierRow[]).map(toTier)
}

export async function getSponsors(): Promise<Sponsor[]> {
  const supabase = getBrowserClient()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('sponsors')
    .select('*')
    .order('name', { ascending: true })
  if (error) throw error
  return ((data || []) as SponsorRow[]).map(toSponsor)
}

export async function getSponsorBySlug(slug: string): Promise<Sponsor | null> {
  const supabase = getBrowserClient()
  if (!supabase) return null
  const { data, error } = await supabase
    .from('sponsors')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()
  if (error || !data) return null
  return toSponsor(data as SponsorRow)
}

// ============================================
// Auth-related types
// ============================================

export type UserRole = 'organizer' | 'sponsor'

// ============================================
// Server-side helpers (using service role for admin ops)
// These MUST only be called from Server Components, Server Actions, or Route Handlers
// ============================================

export async function fetchMyRoleServer(userId: string): Promise<UserRole | null> {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .maybeSingle()
  if (error || !data) return null
  return (data.role as UserRole) || null
}

export async function createUserProfileServer(
  userId: string,
  fullName: string,
  role: UserRole
): Promise<boolean> {
  const supabase = createServiceRoleClient()
  const { error } = await supabase.from('profiles').upsert({
    id: userId,
    full_name: fullName,
    role,
  })
  if (error) {
    console.error('Failed to create profile:', error)
    return false
  }
  return true
}

export async function fetchMyRoleBrowser(userId: string): Promise<UserRole | null> {
  const supabase = getBrowserClient()
  if (!supabase) return null
  const { data, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .maybeSingle()
  if (error || !data) return null
  return (data.role as UserRole) || null
}

// ============================================
// Event management (organizer only - RLS enforced)
// ============================================

export interface CreateEventInput {
  slug: string
  title: string
  organizer_id: string
  category: EventCategory
  city: string
  venue: string
  date: string
  end_date?: string
  audience: number
  description: string
  image?: string
  funding_goal: number
  funding_raised?: number
  tags?: string[]
}

export async function createEvent(input: CreateEventInput): Promise<Event | null> {
  const supabase = getBrowserClient()
  if (!supabase) {
    console.error('Supabase client not initialized - check env vars')
    return null
  }
  const { data, error } = await supabase
    .from('events')
    .insert(input)
    .select(EVENT_SELECT)
    .single()
  if (error) {
    console.error('Supabase createEvent error:', error)
    throw error
  }
  return toEvent(data as EventRow)
}

export interface CreateTierInput {
  event_id: string
  name: string
  price: number
  perks: string[]
  slots: number
}

export async function createTier(input: CreateTierInput): Promise<SponsorshipTier | null> {
  const supabase = getBrowserClient()
  if (!supabase) return null
  const { data, error } = await supabase
    .from('sponsorship_tiers')
    .insert(input)
    .select()
    .single()
  if (error) throw error
  return toTier(data as TierRow)
}

export async function getMyEvents(organizerId: string): Promise<Event[]> {
  const supabase = getBrowserClient()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_SELECT)
    .eq('organizer_id', organizerId)
    .order('created_at', { ascending: false })
  if (error) throw error
  const rows = (data || []) as EventRow[]
  const tiers = await fetchTiersFor(rows.map((r) => r.id))
  return rows.map((r) => toEvent(r, tiers.get(r.id) || []))
}

export async function setEventStatus(id: string, status: Event['status']): Promise<void> {
  const supabase = getBrowserClient()
  if (!supabase) return
  const { error } = await supabase.from('events').update({ status }).eq('id', id)
  if (error) throw error
}

// ============================================
// Sponsorship requests (two-way workflow - RLS enforced)
// ============================================

export interface CreateRequestInput {
  direction: RequestDirection
  initiator_role: 'organizer' | 'sponsor'
  initiator_id: string
  initiator_name: string
  initiator_email: string
  sponsor_id?: string
  sponsor_name: string
  event_id?: string
  event_name: string
  organizer_name: string
  proposed_amount?: number
  requirements?: string
  tier_name?: string
  message: string
}

export async function createRequest(
  input: CreateRequestInput
): Promise<SponsorshipRequest | null> {
  const supabase = getBrowserClient()
  if (!supabase) return null
  const { data, error } = await supabase
    .from('sponsorship_requests')
    .insert(input)
    .select()
    .single()
  if (error) throw error
  return toRequest(data as RequestRow)
}

// RLS scopes rows to: initiator = me, my sponsor profile, or my organized events.
export async function getMyRequests(): Promise<SponsorshipRequest[]> {
  const supabase = getBrowserClient()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('sponsorship_requests')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return ((data || []) as RequestRow[]).map(toRequest)
}

export async function updateRequestStatus(
  id: string,
  status: RequestStatus
): Promise<void> {
  const supabase = getBrowserClient()
  if (!supabase) return
  const { error } = await supabase
    .from('sponsorship_requests')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

// ============================================
// Sponsor profile
// ============================================

export async function getMySponsorProfile(userId: string): Promise<Sponsor | null> {
  const supabase = getBrowserClient()
  if (!supabase) return null
  const { data, error } = await supabase
    .from('sponsors')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()
  if (error || !data) return null
  return toSponsor(data as SponsorRow)
}

// ============================================
// Shortlists (sponsor only - RLS enforced)
// ============================================

export async function addToShortlist(
  sponsorId: string,
  eventId: string
): Promise<void> {
  const supabase = getBrowserClient()
  if (!supabase) return
  const { error } = await supabase
    .from('sponsor_shortlists')
    .insert({ sponsor_id: sponsorId, event_id: eventId })
  if (error) throw error
}

export async function removeFromShortlist(
  sponsorId: string,
  eventId: string
): Promise<void> {
  const supabase = getBrowserClient()
  if (!supabase) return
  const { error } = await supabase
    .from('sponsor_shortlists')
    .delete()
    .eq('sponsor_id', sponsorId)
    .eq('event_id', eventId)
  if (error) throw error
}

export async function getShortlistedEvents(sponsorId: string): Promise<Event[]> {
  const supabase = getBrowserClient()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('sponsor_shortlists')
    .select('event_id')
    .eq('sponsor_id', sponsorId)
  if (error) throw error
  const eventIds = (data || []).map((d: { event_id: string }) => d.event_id)
  if (!eventIds.length) return []
  const { data: events, error: e2 } = await supabase
    .from('events')
    .select(EVENT_SELECT)
    .in('id', eventIds)
    .order('date', { ascending: true })
  if (e2) throw e2
  const rows = (events || []) as EventRow[]
  const tiers = await fetchTiersFor(rows.map((r) => r.id))
  return rows.map((r) => toEvent(r, tiers.get(r.id) || []))
}

export async function getShortlistedEventIds(
  sponsorId: string
): Promise<Set<string>> {
  const supabase = getBrowserClient()
  if (!supabase) return new Set()
  const { data, error } = await supabase
    .from('sponsor_shortlists')
    .select('event_id')
    .eq('sponsor_id', sponsorId)
  if (error) return new Set()
  return new Set((data || []).map((d: { event_id: string }) => d.event_id))
}