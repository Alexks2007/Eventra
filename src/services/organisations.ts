import { isEventCompleted } from '../lib/formatters'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  getDemoOrganisations,
  getDemoPublishedEvents,
  isJudgeDemoActive,
} from './demoStore'
import type { EventRecord, OrganisationRecord } from '../types/database'

export async function fetchOrganisations(): Promise<{
  organisations: OrganisationRecord[]
  fromDatabase: boolean
}> {
  if (!isSupabaseConfigured || !supabase || isJudgeDemoActive()) {
    return { organisations: getDemoOrganisations(), fromDatabase: false }
  }

  try {
    const { data, error } = await supabase
      .from('organisations')
      .select(
        `
        *,
        members:organisation_members(
          id,
          organisation_id,
          profile_id,
          member_role,
          contact_phone,
          is_demo_phone,
          profile:profiles(id, full_name, email, department)
        )
      `,
      )
      .order('name', { ascending: true })

    if (error || !data || data.length === 0) {
      return { organisations: getDemoOrganisations(), fromDatabase: false }
    }
    return {
      organisations: data as OrganisationRecord[],
      fromDatabase: true,
    }
  } catch {
    return { organisations: getDemoOrganisations(), fromDatabase: false }
  }
}

export async function fetchOrganisationDetail(slugOrId: string): Promise<{
  organisation: OrganisationRecord | null
  upcomingEvents: EventRecord[]
  fromDatabase: boolean
}> {
  const resolveDemoDetail = () => {
    const orgs = getDemoOrganisations()
    const found =
      orgs.find((org) => org.slug === slugOrId || org.id === slugOrId) ?? null
    const upcomingEvents = found
      ? getDemoPublishedEvents().filter(
          (e) => e.organisation_id === found.id && !isEventCompleted(e),
        )
      : []
    return { organisation: found, upcomingEvents, fromDatabase: false }
  }

  if (!isSupabaseConfigured || !supabase || isJudgeDemoActive()) {
    return resolveDemoDetail()
  }

  try {
    const { data: orgData, error: orgError } = await supabase
      .from('organisations')
      .select(
        `
        *,
        members:organisation_members(
          id,
          organisation_id,
          profile_id,
          member_role,
          contact_phone,
          is_demo_phone,
          profile:profiles(id, full_name, email, department)
        )
      `,
      )
      .or(`id.eq.${slugOrId},slug.eq.${slugOrId}`)
      .maybeSingle()

    if (orgError) return resolveDemoDetail()
    if (!orgData) {
      const demoFallback = resolveDemoDetail()
      if (demoFallback.organisation) return demoFallback
      return { organisation: null, upcomingEvents: [], fromDatabase: true }
    }

    const today = new Date().toISOString().slice(0, 10)
    const { data: eventsData, error: eventsError } = await supabase
      .from('events')
      .select(
        `
        *,
        organisation:organisations(id, slug, name, type, department),
        venue:venues(id, slug, name, building, venue_type)
      `,
      )
      .eq('organisation_id', (orgData as OrganisationRecord).id)
      .in('status', ['approved', 'published'])
      .gte('event_date', today)
      .order('event_date', { ascending: true })

    if (eventsError) return resolveDemoDetail()

    return {
      organisation: orgData as OrganisationRecord,
      upcomingEvents: (eventsData ?? []) as EventRecord[],
      fromDatabase: true,
    }
  } catch {
    return resolveDemoDetail()
  }
}

export async function fetchMyAssignedOrganisation(
  profileId: string,
  role: 'coordinator' | 'faculty',
): Promise<OrganisationRecord | null> {
  if (!isSupabaseConfigured || !supabase || isJudgeDemoActive()) return null

  const { data, error } = await supabase
    .from('organisation_members')
    .select(
      `
      organisation:organisations(
        *,
        members:organisation_members(
          id,
          organisation_id,
          profile_id,
          member_role,
          contact_phone,
          is_demo_phone,
          profile:profiles(id, full_name, email, department)
        )
      )
    `,
    )
    .eq('profile_id', profileId)
    .eq('member_role', role)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null

  const row = data as unknown as { organisation: OrganisationRecord | null }
  return row.organisation
}
