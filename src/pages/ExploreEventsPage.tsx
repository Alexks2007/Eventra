import { ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { EventCard } from '../components/events/EventCard'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { Button } from '../components/ui/Button'
import { EmptyState, ErrorBanner, SkeletonCardGrid } from '../components/ui/StateViews'
import { useAuth } from '../context/useAuth'
import { isEventCompleted } from '../lib/formatters'
import { subscribeDemoStore } from '../services/demoStore'
import {
  ALL_EVENT_CATEGORIES,
  fetchMyBookmarkIds,
  fetchPublishedEvents,
  toggleBookmark,
} from '../services/events'
import { fetchOrganisations } from '../services/organisations'
import { fetchVenues } from '../services/venues'
import type {
  EventRecord,
  OrganisationRecord,
  VenueRecord,
} from '../types/database'

export function ExploreEventsPage() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [events, setEvents] = useState<EventRecord[]>([])
  const [organisations, setOrganisations] = useState<OrganisationRecord[]>([])
  const [venues, setVenues] = useState<VenueRecord[]>([])
  const [bookmarkIds, setBookmarkIds] = useState<string[]>([])

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') ?? '')
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') ?? 'All',
  )
  const [selectedOrgId, setSelectedOrgId] = useState('All')
  const [selectedVenueId, setSelectedVenueId] = useState('All')
  const [selectedDate, setSelectedDate] = useState('')
  const [timeScope, setTimeScope] = useState<'upcoming' | 'past' | 'all'>('upcoming')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    setError('')
    try {
      const [evts, orgRes, venueRes] = await Promise.all([
        fetchPublishedEvents(),
        fetchOrganisations(),
        fetchVenues(),
      ])
      setEvents(evts)
      setOrganisations(orgRes.organisations)
      setVenues(venueRes.venues)
      if (user) {
        setBookmarkIds(await fetchMyBookmarkIds(user.id))
      } else {
        setBookmarkIds([])
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load published events.',
      )
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) void loadData()
    })
    const unsub = subscribeDemoStore(() => {
      if (active) void loadData()
    })
    return () => {
      active = false
      unsub()
    }
  }, [loadData])

  const handleToggleBookmark = async (eventId: string) => {
    if (!user) {
      navigate('/login')
      return
    }
    const currently = bookmarkIds.includes(eventId)
    try {
      const nextState = await toggleBookmark(eventId, user.id, currently)
      setBookmarkIds((prev) =>
        nextState ? [...prev, eventId] : prev.filter((id) => id !== eventId),
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not update bookmark right now.',
      )
    }
  }

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return events
      .filter((event) => {
        const completed = isEventCompleted(event)
        if (timeScope === 'upcoming' && completed) return false
        if (timeScope === 'past' && !completed) return false
        if (selectedCategory !== 'All' && event.category !== selectedCategory) {
          return false
        }
        if (
          selectedOrgId !== 'All' &&
          event.organisation_id !== selectedOrgId &&
          event.organisation?.slug !== selectedOrgId
        ) {
          return false
        }
        if (
          selectedVenueId !== 'All' &&
          event.venue_id !== selectedVenueId &&
          event.venue?.slug !== selectedVenueId
        ) {
          return false
        }
        if (selectedDate && event.event_date !== selectedDate) return false
        if (!q) return true
        return (
          event.title.toLowerCase().includes(q) ||
          event.description.toLowerCase().includes(q) ||
          (event.organisation?.name.toLowerCase().includes(q) ?? false) ||
          (event.venue?.name.toLowerCase().includes(q) ?? false) ||
          (event.custom_venue_name?.toLowerCase().includes(q) ?? false)
        )
      })
      .sort((a, b) =>
        sortOrder === 'asc'
          ? a.event_date.localeCompare(b.event_date)
          : b.event_date.localeCompare(a.event_date),
      )
  }, [
    events,
    searchQuery,
    selectedCategory,
    selectedOrgId,
    selectedVenueId,
    selectedDate,
    timeScope,
    sortOrder,
  ])

  const resetFilters = () => {
    setSearchQuery('')
    setSelectedCategory('All')
    setSelectedOrgId('All')
    setSelectedVenueId('All')
    setSelectedDate('')
    setTimeScope('upcoming')
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F1E8] text-[#092C2B]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#315453]">
              Campus Discovery
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-[#092C2B]">
              Explore Events
            </h1>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-[#092C2B]/12 bg-white p-1">
            {(['upcoming', 'past', 'all'] as const).map((scope) => (
              <button
                key={scope}
                type="button"
                onClick={() => setTimeScope(scope)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  timeScope === scope
                    ? 'bg-[#092C2B] text-[#C6FF3D]'
                    : 'text-[#315453] hover:text-[#092C2B]'
                }`}
              >
                {scope}
              </button>
            ))}
          </div>
        </div>

        {/* Multi-Filter Toolbar */}
        <div className="mt-6 rounded-xl border border-[#092C2B]/12 bg-white p-4 shadow-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#315453]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by event name, club, or venue..."
                aria-label="Search events"
                className="h-10 w-full rounded-lg border border-[#092C2B]/15 bg-[#FAF9F4] pl-9 pr-9 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#315453]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <select
              value={selectedOrgId}
              onChange={(e) => setSelectedOrgId(e.target.value)}
              aria-label="Filter by organisation"
              className="h-10 rounded-lg border border-[#092C2B]/15 bg-[#FAF9F4] px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
            >
              <option value="All">All Organisations</option>
              {organisations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                  {org.department ? ` (${org.department})` : ''}
                </option>
              ))}
            </select>

            <select
              value={selectedVenueId}
              onChange={(e) => setSelectedVenueId(e.target.value)}
              aria-label="Filter by venue"
              className="h-10 rounded-lg border border-[#092C2B]/15 bg-[#FAF9F4] px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
            >
              <option value="All">All Venues</option>
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.building})
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                aria-label="Filter by date"
                className="h-10 flex-1 rounded-lg border border-[#092C2B]/15 bg-[#FAF9F4] px-3 text-xs text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
                }
                title="Sort by date"
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#092C2B]/15 bg-[#FAF9F4] px-3 text-xs font-semibold text-[#092C2B] hover:bg-[#092C2B]/10"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                {sortOrder === 'asc' ? 'Soonest' : 'Latest'}
              </button>
            </div>
          </div>

          {/* Category Pills */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#092C2B]/10 pt-3">
            <div className="flex flex-wrap gap-1.5">
              {['All', ...ALL_EVENT_CATEGORIES].map((cat) => {
                const active = selectedCategory === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#C6FF3D] text-[#092C2B] ring-1 ring-[#092C2B]/25'
                        : 'bg-[#F3F1E8]/60 text-[#315453] hover:bg-[#092C2B]/10 hover:text-[#092C2B]'
                    }`}
                  >
                    {cat}
                  </button>
                )
              })}
            </div>

            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#315453]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {filteredEvents.length} events
            </span>
          </div>
        </div>

        {error && (
          <div className="mt-6">
            <ErrorBanner message={error} onRetry={loadData} />
          </div>
        )}

        <div className="mt-8">
          {loading ? (
            <SkeletonCardGrid count={6} />
          ) : filteredEvents.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((event, idx) => (
                <EventCard
                  key={event.id}
                  event={event}
                  index={idx}
                  isBookmarked={bookmarkIds.includes(event.id)}
                  onToggleBookmark={handleToggleBookmark}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No events match your filters"
              description="Try adjusting your category, organisation, venue, date, or time filter."
              action={
                <Button variant="lime" size="sm" onClick={resetFilters}>
                  Reset All Filters
                </Button>
              }
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
