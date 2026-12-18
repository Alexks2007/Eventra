import { Building2, Calendar, MapPin, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { EmptyState, ErrorBanner, SkeletonCardGrid } from '../components/ui/StateViews'
import { VENUE_GROUPS } from '../data/venues'
import { formatEventDate, formatTime, isEventCompleted } from '../lib/formatters'
import { fetchPublishedEvents } from '../services/events'
import { fetchVenues } from '../services/venues'
import type { EventRecord, VenueRecord } from '../types/database'

export function VenuesPage() {
  const [venues, setVenues] = useState<VenueRecord[]>([])
  const [events, setEvents] = useState<EventRecord[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGroup, setSelectedGroup] = useState<string>('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const [venueRes, evts] = await Promise.all([
          fetchVenues(),
          fetchPublishedEvents(),
        ])
        if (!active) return
        setVenues(venueRes.venues)
        setEvents(evts.filter((e) => !isEventCompleted(e)))
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load venues.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const filteredVenues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return venues.filter((v) => {
      if (selectedGroup !== 'All' && v.building !== selectedGroup) return false
      if (!q) return true
      return (
        v.name.toLowerCase().includes(q) ||
        v.building.toLowerCase().includes(q) ||
        v.venue_type.toLowerCase().includes(q)
      )
    })
  }, [venues, searchQuery, selectedGroup])

  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F1E8] text-[#092C2B]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#315453]">
              RSET Campus Locations
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-[#092C2B]">
              Campus Venues
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#315453]">
              Predefined campus halls, lecture rooms, and outdoor spaces. Venue
              categories are organisational labels, not restrictions on which
              event types can use a venue.
            </p>
          </div>

          <span className="rounded-lg border border-[#092C2B]/12 bg-white px-3.5 py-2 font-mono text-xs font-semibold text-[#092C2B]">
            {filteredVenues.length} / {venues.length} venues
          </span>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-[#092C2B]/12 bg-white p-4 shadow-xs lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            {VENUE_GROUPS.map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => setSelectedGroup(group)}
                className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  selectedGroup === group
                    ? 'bg-[#092C2B] text-[#C6FF3D]'
                    : 'bg-[#F3F1E8]/70 text-[#315453] hover:bg-[#092C2B]/10 hover:text-[#092C2B]'
                }`}
              >
                {group}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#315453]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search venue or building..."
              aria-label="Search venues"
              className="h-10 w-full rounded-lg border border-[#092C2B]/15 bg-[#FAF9F4] pl-9 pr-9 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear venue search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#315453]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-6">
            <ErrorBanner message={error} />
          </div>
        )}

        <div className="mt-8">
          {loading ? (
            <SkeletonCardGrid count={6} />
          ) : filteredVenues.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredVenues.map((venue) => {
                const venueUpcoming = events.filter(
                  (e) =>
                    (e.venue_id === venue.id || e.venue?.slug === venue.slug) &&
                    e.event_date >= today,
                )

                return (
                  <div
                    key={venue.id}
                    className="flex flex-col justify-between rounded-xl border border-[#092C2B]/12 bg-white p-5 shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-[#092C2B]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                          {venue.venue_type}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase text-[#315453]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF3D] ring-1 ring-[#092C2B]" />
                          {venue.status}
                        </span>
                      </div>

                      <h2 className="mt-3 font-display text-lg font-extrabold text-[#092C2B]">
                        {venue.name}
                      </h2>

                      <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-[#315453]">
                        <Building2 className="h-3.5 w-3.5" />
                        {venue.building}
                      </p>

                      {venue.description && (
                        <p className="mt-2.5 text-sm leading-relaxed text-[#315453]">
                          {venue.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 border-t border-[#092C2B]/10 pt-3">
                      {venueUpcoming.length > 0 ? (
                        <div className="space-y-1.5">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#315453]">
                            Upcoming Bookings
                          </p>
                          {venueUpcoming.slice(0, 2).map((ev) => (
                            <Link
                              key={ev.id}
                              to={`/events/${ev.id}`}
                              className="flex items-center justify-between gap-2 rounded-lg bg-[#F3F1E8]/70 px-2.5 py-1.5 text-xs font-semibold text-[#092C2B] hover:bg-[#092C2B]/10"
                            >
                              <span className="truncate">{ev.title}</span>
                              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-[#315453]">
                                <Calendar className="h-3 w-3" />
                                {formatEventDate(ev.event_date)}{' '}
                                {formatTime(ev.start_time)}
                              </span>
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <p className="flex items-center gap-1.5 font-mono text-[11px] text-[#315453]">
                          <MapPin className="h-3.5 w-3.5" />
                          Available for coordinator scheduling
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <EmptyState
              title="No matching venues"
              description="Try clearing your search or selecting All buildings."
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
