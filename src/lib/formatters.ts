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

const SHORT_MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
] as const

export interface EventDateBadgeParts {
  month: string
  day: string
  year: string
}

/**
 * Extracts uppercase 3-letter month, zero-padded 2-digit day, and 4-digit year
 * from either an ISO date (YYYY-MM-DD) or display date string without timezone drift.
 */
export function getEventDateBadgeParts(
  isoDate?: string | null,
  displayDate?: string | null,
): EventDateBadgeParts {
  const candidates = [isoDate, displayDate]
  for (const candidate of candidates) {
    if (!candidate) continue
    const trimmed = candidate.trim()
    if (!trimmed) continue

    const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:$|T|\s)/.exec(trimmed)
    if (isoMatch) {
      const year = isoMatch[1]
      const monthIdx = Number(isoMatch[2]) - 1
      const dayNum = Number(isoMatch[3])
      if (monthIdx >= 0 && monthIdx < 12 && dayNum >= 1 && dayNum <= 31) {
        return {
          month: SHORT_MONTHS[monthIdx],
          day: String(dayNum).padStart(2, '0'),
          year,
        }
      }
    }

    const parsed = new Date(trimmed)
    if (!Number.isNaN(parsed.getTime())) {
      return {
        month: SHORT_MONTHS[parsed.getMonth()],
        day: String(parsed.getDate()).padStart(2, '0'),
        year: String(parsed.getFullYear()),
      }
    }
  }

  return { month: 'TBD', day: '--', year: '' }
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

/**
 * Validates a real 10-digit Indian mobile number (accepts optional +91 / 91 / 0 prefix).
 * Rejects placeholder numbers (e.g. +91 00000 00001) on coordinator submissions.
 */
export function validateIndianPhone(raw: string):
  | { valid: true; digits: string; formatted: string }
  | { valid: false; error: string } {
  const cleaned = raw.replace(/[\s\-()]/g, '')
  if (!cleaned) {
    return { valid: false, error: 'Contact phone number is required.' }
  }

  let digits = cleaned
  if (digits.startsWith('+91')) {
    digits = digits.slice(3)
  } else if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2)
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1)
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      valid: false,
      error:
        'Enter a valid 10-digit Indian mobile number starting with 6–9 (e.g., +91 98765 43210).',
    }
  }

  return {
    valid: true,
    digits,
    formatted: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`,
  }
}

/**
 * Returns a clickable `tel:` URI only for verified non-demo contact numbers.
 * Placeholder demo numbers are never marked callable.
 */
export function toCallableTelHref(
  phone?: string | null,
  isDemoContact?: boolean,
): string | null {
  if (isDemoContact || !phone) return null
  const result = validateIndianPhone(phone)
  if (!result.valid) return null
  return `tel:+91${result.digits}`
}

const RAW_BACKEND_ERROR_PATTERNS = [
  /supabase/i,
  /postgres/i,
  /pgrst/i,
  /failed to fetch/i,
  /networkerror/i,
  /fetch failed/i,
  /load failed/i,
  /econnrefused/i,
  /etimedout/i,
  /enotfound/i,
  /row-level security/i,
  /violates .* constraint/i,
  /duplicate key value/i,
  /relation ".*" does not exist/i,
  /\bjwt\b/i,
  /\.env\.local/i,
  /database connection/i,
]

/**
 * Ensures raw database, network, or backend configuration errors never reach
 * user-facing event screens while preserving actionable domain errors.
 */
export function sanitizeUserFacingMessage(
  raw: string,
  fallback = 'This action could not be completed right now. Please try again shortly.',
): string {
  const trimmed = raw.trim()
  if (!trimmed) return fallback
  if (RAW_BACKEND_ERROR_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return fallback
  }
  return trimmed
}

export function toFriendlyActionError(
  err: unknown,
  fallback = 'This action could not be completed right now. Please try again shortly.',
): Error {
  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : ''
  return new Error(sanitizeUserFacingMessage(raw, fallback))
}
