import { getOrganizationById } from '../data/organizations'
import type { EventRecord, EventStatus } from '../types/database'
import type { CampusEvent } from '../types/event'

export const UNSPECIFIED_ORGANIZATION_LABEL = 'Organization not specified'

export function getEventOrganisationInfo(
  event: Pick<EventRecord, 'organisation_id' | 'organisation'>,
): {
  name: string
  department: string | null
  slug: string | null
} {
  const centralizedById = getOrganizationById(event.organisation_id)
  if (centralizedById) {
    return {
      name: centralizedById.name,
      department: centralizedById.department,
      slug: centralizedById.id,
    }
  }

  // In Supabase mode, `organisation_id` is a DB UUID while `organisation.slug` matches our official directory.
  if (event.organisation?.slug) {
    const centralizedBySlug = getOrganizationById(event.organisation.slug)
    if (centralizedBySlug) {
      return {
        name: centralizedBySlug.name,
        department: centralizedBySlug.department,
        slug: centralizedBySlug.id,
      }
    }
  }

  return {
    name: UNSPECIFIED_ORGANIZATION_LABEL,
    department: null,
    slug: null,
  }
}

export function getCampusEventOrganizer(
  event: Pick<CampusEvent, 'organizer' | 'organizationId'>,
): string {
  const centralized = getOrganizationById(event.organizationId)
  if (centralized) {
    return centralized.name
  }
  return UNSPECIFIED_ORGANIZATION_LABEL
}

export function formatEventDate(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatTime(timeStr: string): string {
  const [hoursStr, minutesStr] = timeStr.split(':')
  const hours = Number(hoursStr)
  const minutes = Number(minutesStr)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return timeStr
  const period = hours >= 12 ? 'PM' : 'AM'
  const hour12 = hours % 12 || 12
  return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`
}

export function formatDateTime(isoStr: string): string {
  const date = new Date(isoStr)
  if (Number.isNaN(date.getTime())) return isoStr
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function getEventVenueName(event: Pick<EventRecord, 'venue' | 'custom_venue_name'>): string {
  return event.venue?.name ?? event.custom_venue_name ?? 'Venue TBD'
}

export function getEventVenueSubline(
  event: Pick<EventRecord, 'venue' | 'custom_venue_name' | 'custom_venue_details'>,
): string | null {
  if (event.venue) {
    return `${event.venue.building} • ${event.venue.venue_type}`
  }
  if (event.custom_venue_details) {
    return `Custom Venue • ${event.custom_venue_details}`
  }
  if (event.custom_venue_name) {
    return 'Custom Event Venue'
  }
  return null
}

export function isEventCompleted(
  event: Pick<EventRecord, 'event_date' | 'is_historical_demo'>,
): boolean {
  if (event.is_historical_demo) return true
  const today = new Date().toISOString().slice(0, 10)
  return event.event_date < today
}

export function getRegistrationAvailability(event: EventRecord): {
  label: string
  canRegister: boolean
  tone: 'open' | 'warning' | 'closed'
} {
  if (event.status === 'cancelled') {
    return { label: 'Cancelled', canRegister: false, tone: 'closed' }
  }
  if (isEventCompleted(event)) {
    return { label: 'Completed', canRegister: false, tone: 'closed' }
  }
  const now = Date.now()
  const deadline = new Date(event.registration_deadline).getTime()
  if (!Number.isNaN(deadline) && now > deadline) {
    return { label: 'Deadline Passed', canRegister: false, tone: 'closed' }
  }
  const count = event.registration_count ?? 0
  if (count >= event.max_participants) {
    return { label: 'Full', canRegister: false, tone: 'closed' }
  }
  const remaining = event.max_participants - count
  if (remaining <= 10) {
    return { label: `${remaining} slots left`, canRegister: true, tone: 'warning' }
  }
  return { label: 'Open', canRegister: true, tone: 'open' }
}

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  draft: 'Draft',
  pending_approval: 'Pending Approval',
  changes_requested: 'Changes Requested',
  approved: 'Approved',
  rejected: 'Rejected',
  published: 'Published',
  cancelled: 'Cancelled',
}
