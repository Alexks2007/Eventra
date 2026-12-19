import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  checkDemoVenueConflicts,
  getDemoVenues,
  isJudgeDemoActive,
} from './demoStore'
import type { VenueRecord } from '../types/database'

export async function fetchVenues(): Promise<{
  venues: VenueRecord[]
  fromDatabase: boolean
}> {
  if (!isSupabaseConfigured || !supabase || isJudgeDemoActive()) {
    return { venues: getDemoVenues(), fromDatabase: false }
  }

  try {
    const { data, error } = await supabase
      .from('venues')
      .select('*')
      .order('building', { ascending: true })
      .order('name', { ascending: true })

    if (error || !data || data.length === 0) {
      return { venues: getDemoVenues(), fromDatabase: false }
    }
    return { venues: data as VenueRecord[], fromDatabase: true }
  } catch {
    return { venues: getDemoVenues(), fromDatabase: false }
  }
}

export interface VenueConflict {
  id: string
  title: string
  start_time: string
  end_time: string
}

export async function checkVenueAvailability(params: {
  venueId: string
  eventDate: string
  startTime: string
  endTime: string
  excludeEventId?: string
}): Promise<VenueConflict[]> {
  if (!isSupabaseConfigured || !supabase || isJudgeDemoActive()) {
    return checkDemoVenueConflicts(params)
  }

  const { data, error } = await supabase
    .from('events')
    .select('id, title, start_time, end_time')
    .eq('venue_id', params.venueId)
    .eq('event_date', params.eventDate)
    .not('status', 'in', '(rejected,cancelled)')

  if (error) throw new Error(error.message)

  return ((data ?? []) as VenueConflict[]).filter((existing) => {
    if (params.excludeEventId && existing.id === params.excludeEventId) {
      return false
    }
    return (
      params.startTime < existing.end_time &&
      params.endTime > existing.start_time
    )
  })
}
