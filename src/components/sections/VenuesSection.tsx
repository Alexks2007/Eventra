import { Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { VENUE_GROUPS, VENUES } from '../../data/venues'
import type { VenueGroup } from '../../types/venue'
import { Button } from '../ui/Button'
import { VenueCard } from './VenueCard'

interface VenuesSectionProps {
  onCreateEventClick?: () => void
}

export function VenuesSection({ onCreateEventClick }: VenuesSectionProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGroup, setSelectedGroup] = useState<'All' | VenueGroup>('All')

  const groupCounts = useMemo(() => {
    const counts: Record<'All' | VenueGroup, number> = {
      All: VENUES.length,
      'Hackathon / Event Venues': 0,
      'Outdoor Venue': 0,
      'Main Building': 0,
      'KE Building': 0,
    }
    for (const venue of VENUES) {
      counts[venue.building] += 1
    }
    return counts
  }, [])

  const filteredVenues = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return VENUES.filter((venue) => {
      const matchesGroup =
        selectedGroup === 'All' || venue.building === selectedGroup
      if (!matchesGroup) return false
      if (!query) return true
      return (
        venue.name.toLowerCase().includes(query) ||
        venue.building.toLowerCase().includes(query) ||
        venue.venueType.toLowerCase().includes(query)
      )
    })
  }, [searchQuery, selectedGroup])

  const resetFilters = () => {
    setSelectedGroup('All')
    setSearchQuery('')
  }

  return (
    <section
      id="venues"
      className="scroll-mt-16 border-b border-[#092C2B]/15 bg-[#F3F1E8] py-20 text-[#092C2B] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#092C2B]/65">
              Campus Locations
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold leading-[1.08] tracking-[-0.025em] text-[#092C2B] sm:text-4xl">
              Venues{' '}
              <span className="underline decoration-[#C6FF3D] decoration-4 underline-offset-4">
                across campus
              </span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#092C2B]/75 sm:text-base">
              Centralized directory of registered campus halls, outdoor spaces,
              and lecture halls. Coordinators can choose any registered venue or
              specify a custom one-off location during event creation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            <div className="inline-flex items-center gap-2 border border-[#092C2B]/20 bg-[#FAF9F4] px-3.5 py-2 font-mono text-xs text-[#092C2B]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>
                Showing <strong>{filteredVenues.length}</strong> /{' '}
                {VENUES.length} venues
              </span>
            </div>

            {onCreateEventClick && (
              <Button variant="teal" size="md" onClick={onCreateEventClick}>
                <Plus className="h-4 w-4 text-[#C6FF3D]" />
                Create Event
              </Button>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-y border-[#092C2B]/20 py-4 lg:flex-row lg:items-center">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Campus venue groups"
          >
            {VENUE_GROUPS.map((group) => {
              const isActive = selectedGroup === group
              return (
                <button
                  key={group}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedGroup(group)}
                  className={`inline-flex cursor-pointer items-center gap-2 border px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors duration-150 ${
                    isActive
                      ? 'border-[#092C2B] bg-[#092C2B] text-[#C6FF3D]'
                      : 'border-[#092C2B]/18 bg-[#FAF9F4] text-[#092C2B]/80 hover:border-[#092C2B] hover:text-[#092C2B]'
                  }`}
                >
                  <span>{group}</span>
                  <span
                    className={`text-[10px] ${
                      isActive ? 'text-[#F3F1E8]/80' : 'text-[#092C2B]/50'
                    }`}
                  >
                    {groupCounts[group]}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="relative w-full lg:w-76">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#092C2B]/60" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search venue or building..."
              aria-label="Search venues by name"
              className="h-10 w-full border border-[#092C2B]/25 bg-[#FAF9F4] pl-9 pr-9 text-sm text-[#092C2B] placeholder:text-[#092C2B]/45 transition-colors focus:border-[#092C2B] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear venue search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-0.5 text-[#092C2B]/60 transition-colors hover:text-[#092C2B]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {filteredVenues.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredVenues.map((venue, index) => (
              <VenueCard key={venue.id} venue={venue} index={index} />
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center justify-center border border-dashed border-[#092C2B]/30 bg-[#FAF9F4] px-6 py-16 text-center">
            <Search className="h-7 w-7 text-[#092C2B]/50" />
            <h3 className="mt-4 font-display text-xl font-bold text-[#092C2B]">
              No matching venues found
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-[#092C2B]/70">
              No campus venues matched{' '}
              {searchQuery ? `"${searchQuery}"` : 'your current filter'}.
            </p>
            <Button
              variant="teal"
              size="sm"
              onClick={resetFilters}
              className="mt-5"
            >
              Reset Venue Filters
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
