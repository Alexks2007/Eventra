import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { AboutSection } from '../components/sections/AboutSection'
import { CreateEventModal } from '../components/sections/CreateEventModal'
import { DiscoverSection } from '../components/sections/DiscoverSection'
import { FeaturedEventSection } from '../components/sections/FeaturedEventSection'
import { HeroSection } from '../components/sections/HeroSection'
import { OrganizationsSection } from '../components/sections/OrganizationsSection'
import { TeamUpSection } from '../components/sections/TeamUpSection'
import { VenuesSection } from '../components/sections/VenuesSection'
import { CAMPUS_EVENTS, EVENT_IMAGE_BY_ID, FEATURED_EVENT } from '../data/events'
import { ORGANIZATIONS } from '../data/organizations'
import {
  formatEventDate,
  formatTime,
  getEventOrganisationInfo,
  getEventVenueName,
  isEventCompleted,
} from '../lib/formatters'
import { isSupabaseConfigured } from '../lib/supabase'
import { getDemoOrganisations, getDemoPublishedEvents, subscribeDemoStore } from '../services/demoStore'
import { fetchPublishedEvents } from '../services/events'
import { fetchOrganisations } from '../services/organisations'
import type { EventRecord, OrganisationRecord } from '../types/database'
import type { CampusEvent, EventCategory, FeaturedEvent } from '../types/event'
import type { VenueGroup, VenueType } from '../types/venue'

function mapDbCategoryToLanding(cat: EventRecord['category']): Exclude<EventCategory, 'All'> {
  if (cat === 'Workshops') return 'Workshop'
  if (cat === 'Hackathons') return 'Hackathon'
  if (
    cat === 'Technical' ||
    cat === 'Hackathon' ||
    cat === 'Workshop' ||
    cat === 'Cultural' ||
    cat === 'Music' ||
    cat === 'Dance' ||
    cat === 'Sports' ||
    cat === 'Social Impact' ||
    cat === 'Debate' ||
    cat === 'Quiz'
  ) {
    return cat
  }
  return 'Technical'
}

function mapDbEventToCampusEvent(record: EventRecord): CampusEvent {
  const orgInfo = getEventOrganisationInfo(record)

  return {
    id: record.id,
    title: record.title,
    category: mapDbCategoryToLanding(record.category),
    date: formatEventDate(record.event_date),
    isoDate: record.event_date,
    time: formatTime(record.start_time),
    venue: getEventVenueName(record),
    venueSelection: record.venue
      ? {
          mode: 'registered',
          venueId: record.venue.id,
          venueName: record.venue.name,
          building: record.venue.building as VenueGroup,
          venueType: record.venue.venue_type as VenueType,
        }
      : record.custom_venue_name
        ? {
            mode: 'custom',
            venueName: record.custom_venue_name,
            locationDetails: record.custom_venue_details ?? undefined,
          }
        : undefined,
    organizer: orgInfo.name,
    organizationId: record.organisation_id || orgInfo.slug || undefined,
    status: 'Registration Open',
    seatsInfo: `${record.registration_count ?? 0} / ${record.max_participants} registered`,
    summary: record.description,
    imageUrl: EVENT_IMAGE_BY_ID[record.id] ?? record.poster_url ?? '',
    imageAlt: record.title,
    teamSize:
      record.registration_type === 'team'
        ? `${record.min_team_size}–${record.max_team_size} members`
        : undefined,
    fromDatabase: !record.id.startsWith('session-'),
  }
}

function mapOrgRecords(records: OrganisationRecord[]) {
  return records.map((org) => {
    const facultyMember = org.members?.find((m) => m.member_role === 'faculty')
    const coordMembers =
      org.members?.filter((m) => m.member_role === 'coordinator') ?? []

    return {
      id: org.slug || org.id,
      name: org.name,
      type: org.type,
      department: org.department,
      assignedFaculty: facultyMember?.profile
        ? {
            id: facultyMember.profile.id,
            name: facultyMember.profile.full_name,
            email: facultyMember.profile.email,
          }
        : null,
      assignedCoordinators: coordMembers
        .filter((m) => m.profile)
        .map((m) => ({
          id: m.profile!.id,
          name: m.profile!.full_name,
          email: m.profile!.email,
        })),
      status: org.status,
    }
  })
}

export function HomePage() {
  const [events, setEvents] = useState<CampusEvent[]>(CAMPUS_EVENTS)
  const [featuredEvent, setFeaturedEvent] =
    useState<FeaturedEvent>(FEATURED_EVENT)
  const [organizations, setOrganizations] = useState(ORGANIZATIONS)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<EventCategory>('All')
  const [createEventOpen, setCreateEventOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '')
      const el = document.getElementById(targetId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }, [location.hash])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      const syncFromDemo = () => {
        const published = getDemoPublishedEvents()
          .filter((r) => !isEventCompleted(r))
          .map(mapDbEventToCampusEvent)
        if (published.length > 0) {
          setEvents(published)
        }
        setOrganizations(mapOrgRecords(getDemoOrganisations()))
      }
      Promise.resolve().then(syncFromDemo)
      return subscribeDemoStore(syncFromDemo)
    }

    let active = true

    Promise.all([fetchPublishedEvents(), fetchOrganisations()])
      .then(([dbRecords, orgRes]) => {
        if (!active) return

        const liveDbEvents = dbRecords
          .filter((r) => r.created_by !== 'sample' && !isEventCompleted(r))
          .map(mapDbEventToCampusEvent)

        if (liveDbEvents.length > 0) {
          setEvents((prev) => {
            const seenIds = new Set(liveDbEvents.map((e) => e.id))
            const seenTitles = new Set(
              liveDbEvents.map((e) => e.title.trim().toLowerCase()),
            )
            const remaining = prev.filter(
              (item) =>
                !seenIds.has(item.id) &&
                !seenTitles.has(item.title.trim().toLowerCase()),
            )
            return [...liveDbEvents, ...remaining]
          })

          const dbFeatured = dbRecords.find(
            (r) => r.created_by !== 'sample' && r.is_featured,
          )
          if (dbFeatured) {
            const mapped = mapDbEventToCampusEvent(dbFeatured)
            setFeaturedEvent({
              ...FEATURED_EVENT,
              ...mapped,
              edition: 'Featured Campus Event • Live',
            })
          }
        }

        if (orgRes.fromDatabase && orgRes.organisations.length > 0) {
          setOrganizations(mapOrgRecords(orgRes.organisations))
        }
      })
      .catch(() => {
        // Gracefully keep local demo events & organisations when Supabase is unreachable
      })

    return () => {
      active = false
    }
  }, [])

  const handleCreateEvent = (newEvent: CampusEvent) => {
    setEvents((prev) => {
      const exists = prev.some(
        (e) =>
          e.id === newEvent.id ||
          e.title.trim().toLowerCase() === newEvent.title.trim().toLowerCase(),
      )
      return exists ? prev : [newEvent, ...prev]
    })
    setSelectedCategory('All')
    setSearchQuery('')
    const discoverEl = document.getElementById('discover')
    if (discoverEl) {
      discoverEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="min-h-screen bg-[#092C2B] text-[#F3F1E8]">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <main>
        <HeroSection
          leadEvent={events[0]}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <DiscoverSection
          events={events}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onCreateEventClick={() => setCreateEventOpen(true)}
        />
        <FeaturedEventSection featuredEvent={featuredEvent} />
        <TeamUpSection />
        <OrganizationsSection organizations={organizations} />
        <VenuesSection onCreateEventClick={() => setCreateEventOpen(true)} />
        <AboutSection />
      </main>
      <Footer />

      <CreateEventModal
        open={createEventOpen}
        onClose={() => setCreateEventOpen(false)}
        onCreateEvent={handleCreateEvent}
      />
    </div>
  )
}
