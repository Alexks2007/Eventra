import type { EventVenueSelection } from './venue'

export type EventCategory =
  | 'All'
  | 'Technical'
  | 'Hackathon'
  | 'Workshop'
  | 'Cultural'
  | 'Music'
  | 'Dance'
  | 'Sports'
  | 'Social Impact'
  | 'Debate'
  | 'Quiz'

export type RegistrationStatus =
  | 'Registration Open'
  | 'Limited Seats'
  | 'Closing Soon'
  | 'Waitlist Open'

export interface CampusEvent {
  id: string
  title: string
  category: Exclude<EventCategory, 'All'>
  date: string
  isoDate?: string
  time: string
  venue: string
  venueSelection?: EventVenueSelection
  organizer: string
  organizationId?: string
  status: RegistrationStatus
  seatsInfo: string
  summary: string
  imageUrl: string
  imageAlt: string
  teamSize?: string
  contactPerson?: string
  contactPhone?: string
  isDemoContact?: boolean
  fromDatabase?: boolean
}

export interface FeaturedEvent extends CampusEvent {
  edition: string
  highlights: string[]
  tracks: string[]
  prizeOrPerk: string
}

export interface TeamUpRolePreview {
  id: string
  teamName: string
  eventTitle: string
  category: Exclude<EventCategory, 'All'>
  lookingFor: string[]
  currentMembers: number
  maxMembers: number
  leadHandle: string
  note: string
}
