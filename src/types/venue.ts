export type VenueType = 'Hall' | 'Classroom' | 'Outdoor Space' | 'Event Venue'

export type VenueStatus = 'active' | 'inactive'

export type VenueGroup =
  | 'Hackathon / Event Venues'
  | 'Outdoor Venue'
  | 'Main Building'
  | 'KE Building'

export interface Venue {
  id: string
  name: string
  building: VenueGroup
  venueType: VenueType
  description?: string
  status: VenueStatus
}

/**
 * Row shape designed for future Supabase table mapping (`venues`).
 */
export interface VenueRow {
  id: string
  name: string
  building: VenueGroup
  venue_type: VenueType
  description: string | null
  status: VenueStatus
}

export type EventVenueSelection =
  | {
      mode: 'registered'
      venueId: string
      venueName: string
      building: VenueGroup
      venueType: VenueType
    }
  | {
      mode: 'custom'
      venueName: string
      locationDetails?: string
    }
