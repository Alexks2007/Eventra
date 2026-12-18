import type {
  EventVenueSelection,
  Venue,
  VenueGroup,
  VenueRow,
} from '../types/venue'

export const VENUE_GROUPS: ('All' | VenueGroup)[] = [
  'All',
  'Hackathon / Event Venues',
  'Outdoor Venue',
  'Main Building',
  'KE Building',
]

export const VENUES: Venue[] = [
  // Hackathon / Event Venues (3)
  {
    id: 'gallery-hall',
    name: 'Gallery Hall',
    building: 'Hackathon / Event Venues',
    venueType: 'Hall',
    description: 'Known campus location where hackathons are conducted.',
    status: 'active',
  },
  {
    id: 'multimedia-hall',
    name: 'Multimedia Hall',
    building: 'Hackathon / Event Venues',
    venueType: 'Hall',
    description: 'Known campus location where hackathons are conducted.',
    status: 'active',
  },
  {
    id: 'new-canteen',
    name: 'New Canteen',
    building: 'Hackathon / Event Venues',
    venueType: 'Event Venue',
    description: 'Known campus location where hackathons are conducted.',
    status: 'active',
  },

  // Outdoor Venue (1)
  {
    id: 'amphitheatre',
    name: 'Amphitheatre',
    building: 'Outdoor Venue',
    venueType: 'Outdoor Space',
    description:
      'Open natural space suitable for dance competitions, performances and other outdoor activities.',
    status: 'active',
  },

  // Main Building (5)
  {
    id: 'lecture-hall-1',
    name: 'Lecture Hall 1',
    building: 'Main Building',
    venueType: 'Classroom',
    description: 'Classroom that can also be used as an event venue.',
    status: 'active',
  },
  {
    id: 'lecture-hall-2',
    name: 'Lecture Hall 2',
    building: 'Main Building',
    venueType: 'Classroom',
    description: 'Classroom that can also be used as an event venue.',
    status: 'active',
  },
  {
    id: 'lecture-hall-3',
    name: 'Lecture Hall 3',
    building: 'Main Building',
    venueType: 'Classroom',
    description: 'Classroom that can also be used as an event venue.',
    status: 'active',
  },
  {
    id: 'lecture-hall-4',
    name: 'Lecture Hall 4',
    building: 'Main Building',
    venueType: 'Classroom',
    description: 'Classroom that can also be used as an event venue.',
    status: 'active',
  },
  {
    id: 'lecture-hall-5',
    name: 'Lecture Hall 5',
    building: 'Main Building',
    venueType: 'Classroom',
    description: 'Classroom that can also be used as an event venue.',
    status: 'active',
  },

  // KE Building (5)
  {
    id: 'ke-lecture-hall-1',
    name: 'KE Lecture Hall 1',
    building: 'KE Building',
    venueType: 'Classroom',
    description: 'Classroom that can also be used as an event venue.',
    status: 'active',
  },
  {
    id: 'ke-lecture-hall-2',
    name: 'KE Lecture Hall 2',
    building: 'KE Building',
    venueType: 'Classroom',
    description: 'Classroom that can also be used as an event venue.',
    status: 'active',
  },
  {
    id: 'ke-lecture-hall-3',
    name: 'KE Lecture Hall 3',
    building: 'KE Building',
    venueType: 'Classroom',
    description: 'Classroom that can also be used as an event venue.',
    status: 'active',
  },
  {
    id: 'ke-lecture-hall-4',
    name: 'KE Lecture Hall 4',
    building: 'KE Building',
    venueType: 'Classroom',
    description: 'Classroom that can also be used as an event venue.',
    status: 'active',
  },
  {
    id: 'ke-lecture-hall-5',
    name: 'KE Lecture Hall 5',
    building: 'KE Building',
    venueType: 'Classroom',
    description: 'Classroom that can also be used as an event venue.',
    status: 'active',
  },
]

/**
 * Maps a Supabase `venues` table row into the UI domain model.
 */
export function mapVenueRow(row: VenueRow): Venue {
  return {
    id: row.id,
    name: row.name,
    building: row.building,
    venueType: row.venue_type,
    description: row.description ?? undefined,
    status: row.status,
  }
}

export function formatVenueLabel(selection: EventVenueSelection): string {
  if (selection.mode === 'registered') {
    return selection.venueName
  }
  return selection.locationDetails?.trim()
    ? `${selection.venueName} (${selection.locationDetails.trim()})`
    : selection.venueName
}
