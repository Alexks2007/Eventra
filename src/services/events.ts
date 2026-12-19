import { toFriendlyActionError, validateIndianPhone } from '../lib/formatters'
import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase'
import {
  cancelDemoRegistration,
  createDemoEvent,
  getDemoBookmarkIds,
  getDemoEventApprovals,
  getDemoEventById,
  getDemoEventRegistrations,
  getDemoMyRegistrations,
  getDemoOrganisationEvents,
  getDemoPublishedEvents,
  isJudgeDemoActive,
  registerDemoForEvent,
  reviewDemoEventSubmission,
  toggleDemoBookmark,
  updateDemoEvent,
} from './demoStore'
import type {
  EventApprovalRecord,
  EventCategory,
  EventRecord,
  EventStatus,
  RegistrationMethod,
  RegistrationRecord,
  RegistrationType,
} from '../types/database'

export const ALL_EVENT_CATEGORIES: EventCategory[] = [
  'Technical',
  'Hackathon',
  'Workshop',
  'Cultural',
  'Music',
  'Dance',
  'Sports',
  'Social Impact',
  'Debate',
  'Quiz',
]

export interface UpsertEventPayload {
  title: string
  description: string
  organisation_id: string
  category: EventCategory
  poster_url: string | null
  event_date: string
  start_time: string
  end_time: string
  registration_deadline: string
  venue_id: string | null
  custom_venue_name: string | null
  custom_venue_details: string | null
  registration_method: RegistrationMethod
  external_registration_url: string | null
  registration_type: RegistrationType
  teamup_enabled: boolean
  max_participants: number
  min_team_size: number
  max_team_size: number
  additional_instructions: string | null
  contact_person_name: string
  contact_phone: string
  is_demo_contact?: boolean
  status: Extract<EventStatus, 'draft' | 'pending_approval'>
}

const EVENT_SELECT = `
  *,
  organisation:organisations(id, slug, name, type, department),
  venue:venues(id, slug, name, building, venue_type)
`

export async function fetchPublishedEvents(): Promise<EventRecord[]> {
  if (!isSupabaseConfigured || !supabase || isJudgeDemoActive()) {
    return getDemoPublishedEvents()
  }

  try {
    const { data, error } = await supabase
      .from('events')
      .select(EVENT_SELECT)
      .in('status', ['approved', 'published'])
      .order('event_date', { ascending: true })
      .order('start_time', { ascending: true })

    if (error) return getDemoPublishedEvents()

    const dbEvents = (data ?? []) as EventRecord[]
    if (dbEvents.length === 0) return getDemoPublishedEvents()

    const { data: regRows } = await supabase
      .from('registrations')
      .select('event_id')
      .eq('status', 'registered')
      .in(
        'event_id',
        dbEvents.map((e) => e.id),
      )

    const counts = new Map<string, number>()
    for (const row of regRows ?? []) {
      const id = (row as { event_id: string }).event_id
      counts.set(id, (counts.get(id) ?? 0) + 1)
    }

    return dbEvents.map((event) => ({
      ...event,
      registration_count: counts.get(event.id) ?? 0,
    }))
  } catch {
    return getDemoPublishedEvents()
  }
}

export async function fetchEventById(
  eventId: string,
): Promise<EventRecord | null> {
  if (!isSupabaseConfigured || !supabase || isJudgeDemoActive()) {
    return getDemoEventById(eventId)
  }

  try {
    const { data, error } = await supabase
      .from('events')
      .select(EVENT_SELECT)
      .eq('id', eventId)
      .maybeSingle()

    if (error || !data) {
      return getDemoEventById(eventId)
    }

    const { count } = await supabase
      .from('registrations')
      .select('*', { count: 'exact', head: true })
      .eq('event_id', eventId)
      .eq('status', 'registered')

    return {
      ...(data as EventRecord),
      registration_count: count ?? 0,
    }
  } catch {
    return getDemoEventById(eventId)
  }
}

export async function fetchOrganisationEvents(
  organisationId: string,
): Promise<EventRecord[]> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    return getDemoOrganisationEvents(organisationId)
  }
  const client = requireSupabase()
  const { data, error } = await client
    .from('events')
    .select(EVENT_SELECT)
    .eq('organisation_id', organisationId)
    .order('event_date', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []) as EventRecord[]
}

export async function fetchEventApprovals(
  eventId: string,
): Promise<EventApprovalRecord[]> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    return getDemoEventApprovals(eventId)
  }
  const client = requireSupabase()
  const { data, error } = await client
    .from('event_approvals')
    .select('*, reviewer:profiles(id, full_name, email)')
    .eq('event_id', eventId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as EventApprovalRecord[]
}

export async function fetchOrganisationApprovalHistory(
  organisationId: string,
): Promise<(EventApprovalRecord & { event_title?: string; coordinator_name?: string })[]> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    const orgEvents = getDemoOrganisationEvents(organisationId)
    const orgEventIds = new Set(orgEvents.map((e) => e.id))
    return getDemoEventApprovals().filter((a) => orgEventIds.has(a.event_id))
  }
  const client = requireSupabase()
  const orgEvents = await fetchOrganisationEvents(organisationId)
  if (orgEvents.length === 0) return []
  const { data, error } = await client
    .from('event_approvals')
    .select('*, reviewer:profiles(id, full_name, email)')
    .in(
      'event_id',
      orgEvents.map((e) => e.id),
    )
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return ((data ?? []) as EventApprovalRecord[]).map((item) => ({
    ...item,
    event_title: orgEvents.find((e) => e.id === item.event_id)?.title,
  }))
}

export async function uploadEventPoster(
  file: File,
  organisationId: string,
): Promise<string> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('Could not read poster file.'))
      reader.readAsDataURL(file)
    })
  }

  const client = requireSupabase()
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const filePath = `${organisationId}/${crypto.randomUUID()}.${ext}`

  const { error } = await client.storage
    .from('event-posters')
    .upload(filePath, file, { upsert: false })

  if (error) throw new Error(error.message)

  const { data } = client.storage.from('event-posters').getPublicUrl(filePath)
  return data.publicUrl
}

export async function createEvent(
  payload: UpsertEventPayload,
  createdBy: string,
): Promise<EventRecord> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    return createDemoEvent(payload, createdBy)
  }

  if (!payload.contact_person_name?.trim()) {
    throw new Error('Event contact person name is required.')
  }
  const phoneValidation = validateIndianPhone(payload.contact_phone ?? '')
  if (!phoneValidation.valid) {
    throw new Error(phoneValidation.error)
  }

  const client = requireSupabase()
  const { data, error } = await client
    .from('events')
    .insert({
      title: payload.title,
      description: payload.description,
      organisation_id: payload.organisation_id,
      category: payload.category,
      poster_url: payload.poster_url,
      event_date: payload.event_date,
      start_time: payload.start_time,
      end_time: payload.end_time,
      registration_deadline: payload.registration_deadline,
      venue_id: payload.venue_id,
      custom_venue_name: payload.custom_venue_name,
      custom_venue_details: payload.custom_venue_details,
      registration_type: payload.registration_type,
      max_participants: payload.max_participants,
      min_team_size: payload.min_team_size,
      max_team_size: payload.max_team_size,
      additional_instructions: payload.additional_instructions,
      contact_person_name: payload.contact_person_name.trim(),
      contact_phone: phoneValidation.formatted,
      is_demo_contact: Boolean(payload.is_demo_contact),
      status: payload.status,
      created_by: createdBy,
    })
    .select(EVENT_SELECT)
    .single()

  if (error) throw toFriendlyActionError(error, 'Could not save event. Please try again.')
  return data as EventRecord
}

export async function updateEvent(
  eventId: string,
  payload: Partial<Omit<UpsertEventPayload, 'status'>> & { status?: EventStatus },
): Promise<EventRecord> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    return updateDemoEvent(eventId, payload)
  }

  const sanitizedPayload = { ...payload }
  if (sanitizedPayload.contact_person_name !== undefined) {
    if (!sanitizedPayload.contact_person_name.trim()) {
      throw new Error('Event contact person name is required.')
    }
    sanitizedPayload.contact_person_name =
      sanitizedPayload.contact_person_name.trim()
  }
  if (sanitizedPayload.contact_phone !== undefined) {
    const phoneValidation = validateIndianPhone(sanitizedPayload.contact_phone)
    if (!phoneValidation.valid) {
      throw new Error(phoneValidation.error)
    }
    sanitizedPayload.contact_phone = phoneValidation.formatted
    sanitizedPayload.is_demo_contact = Boolean(sanitizedPayload.is_demo_contact)
  }

  const client = requireSupabase()
  const { data, error } = await client
    .from('events')
    .update(sanitizedPayload)
    .eq('id', eventId)
    .select(EVENT_SELECT)
    .single()

  if (error) throw toFriendlyActionError(error, 'Could not update event. Please try again.')
  return data as EventRecord
}

export async function reviewEventSubmission(
  eventId: string,
  decision: 'approved' | 'changes_requested' | 'rejected',
  feedback?: string,
  reviewerId?: string,
): Promise<EventRecord> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    if (!reviewerId) throw new Error('Reviewer session required.')
    return reviewDemoEventSubmission(eventId, reviewerId, decision, feedback)
  }

  const client = requireSupabase()
  const { data, error } = await client.rpc('review_event_submission', {
    p_event_id: eventId,
    p_decision: decision,
    p_feedback: feedback?.trim() || null,
  })

  if (error) throw toFriendlyActionError(error, 'Could not submit review decision.')
  return data as EventRecord
}

export async function registerForEvent(
  eventId: string,
  teamId?: string | null,
  studentId?: string,
): Promise<RegistrationRecord> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    if (!studentId) throw new Error('Please sign in to register.')
    return registerDemoForEvent(eventId, studentId, teamId)
  }

  const client = requireSupabase()
  const { data, error } = await client.rpc('register_for_event', {
    p_event_id: eventId,
    p_team_id: teamId ?? null,
  })

  if (error) throw toFriendlyActionError(error, 'Could not complete registration. Please try again.')
  return data as RegistrationRecord
}

export async function cancelRegistration(registrationId: string): Promise<void> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    cancelDemoRegistration(registrationId)
    return
  }

  const client = requireSupabase()
  const { error } = await client
    .from('registrations')
    .update({ status: 'cancelled' })
    .eq('id', registrationId)

  if (error) throw toFriendlyActionError(error, 'Could not cancel registration. Please try again.')
}

export async function fetchMyRegistrations(
  studentId: string,
): Promise<RegistrationRecord[]> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    return getDemoMyRegistrations(studentId)
  }

  const client = requireSupabase()
  const { data, error } = await client
    .from('registrations')
    .select(
      `
      *,
      event:events(
        *,
        organisation:organisations(id, slug, name, type, department),
        venue:venues(id, slug, name, building, venue_type)
      )
    `,
    )
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as RegistrationRecord[]
}

export async function fetchEventRegistrations(
  eventId: string,
): Promise<RegistrationRecord[]> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    return getDemoEventRegistrations(eventId)
  }

  const client = requireSupabase()
  const { data, error } = await client
    .from('registrations')
    .select('*, student:profiles(id, full_name, email, department, semester)')
    .eq('event_id', eventId)
    .eq('status', 'registered')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as RegistrationRecord[]
}

export async function fetchMyBookmarkIds(studentId: string): Promise<string[]> {
  if (!isSupabaseConfigured || !supabase || isJudgeDemoActive()) {
    return getDemoBookmarkIds(studentId)
  }

  try {
    const { data, error } = await supabase
      .from('bookmarks')
      .select('event_id')
      .eq('student_id', studentId)

    if (error) return []
    return (data ?? []).map((row) => (row as { event_id: string }).event_id)
  } catch {
    return []
  }
}

export async function toggleBookmark(
  eventId: string,
  studentId: string,
  currentlyBookmarked: boolean,
): Promise<boolean> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    return toggleDemoBookmark(eventId, studentId)
  }

  const client = requireSupabase()
  if (currentlyBookmarked) {
    const { error } = await client
      .from('bookmarks')
      .delete()
      .eq('event_id', eventId)
      .eq('student_id', studentId)
    if (error) throw new Error(error.message)
    return false
  }
  const { error } = await client
    .from('bookmarks')
    .insert({ event_id: eventId, student_id: studentId })
  if (error) throw new Error(error.message)
  return true
}
