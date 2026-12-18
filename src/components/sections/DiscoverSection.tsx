import { Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CAMPUS_EVENTS, EVENT_CATEGORIES } from '../../data/events'
import { getCampusEventOrganizer } from '../../lib/formatters'
import type { CampusEvent, EventCategory } from '../../types/event'
import { Button } from '../ui/Button'
import { EventDetailModal } from './EventDetailModal'
import { PosterEventCard, type PosterCardVariant } from './PosterEventCard'

interface DiscoverSectionProps {
  events?: CampusEvent[]
  searchQuery: string
  onSearchChange: (value: string) => void
  selectedCategory: EventCategory
  onCategoryChange: (category: EventCategory) => void
  onCreateEventClick?: () => void
}

export function DiscoverSection({
  events = CAMPUS_EVENTS,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  onCreateEventClick,
}: DiscoverSectionProps) {
  const [activeEvent, setActiveEvent] = useState<CampusEvent | null>(null)

  const categoryCounts = useMemo(() => {
    const counts = Object.fromEntries(
      EVENT_CATEGORIES.map((category) => [category, 0]),
    ) as Record<EventCategory, number>
    counts.All = events.length
    for (const event of events) {
      if (event.category in counts) {
        counts[event.category] += 1
      }
    }
    return counts
  }, [events])

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return events.filter((event) => {
      const matchesCategory =
        selectedCategory === 'All' || event.category === selectedCategory
      if (!matchesCategory) return false
      if (!query) return true
      return (
        event.title.toLowerCase().includes(query) ||
        event.venue.toLowerCase().includes(query) ||
        event.organizer.toLowerCase().includes(query) ||
        getCampusEventOrganizer(event).toLowerCase().includes(query) ||
        event.category.toLowerCase().includes(query)
      )
    })
  }, [events, searchQuery, selectedCategory])

  const useEditorialGrid =
    selectedCategory === 'All' &&
    searchQuery.trim().length === 0 &&
    filteredEvents.length === CAMPUS_EVENTS.length

  const resetFilters = () => {
    onCategoryChange('All')
    onSearchChange('')
  }

  return (
    <section
      id="discover"
      className="scroll-mt-16 border-b border-[#092C2B]/15 bg-[#F3F1E8] py-20 text-[#092C2B] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Masthead */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#092C2B]/65">
              Upcoming Events
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold leading-[1.08] tracking-[-0.025em] text-[#092C2B] sm:text-4xl">
              Discover{' '}
              <span className="underline decoration-[#C6FF3D] decoration-4 underline-offset-4">
                what&apos;s on
              </span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#092C2B]/75 sm:text-base">
              Workshops, 24-hour buildathons, cultural stages, and floodlit
              tournaments across campus. Pick a category or search any venue.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            <div className="inline-flex items-center gap-2 border border-[#092C2B]/20 bg-[#FAF9F4] px-3.5 py-2 font-mono text-xs text-[#092C2B]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>
                Showing <strong>{filteredEvents.length}</strong> /{' '}
                {events.length} posters
              </span>
            </div>

            {onCreateEventClick && (
              <Button variant="teal" size="md" onClick={onCreateEventClick}>
                <Plus className="h-4 w-4 text-[#C6FF3D]" />
                Create Event
              </Button>
            )}

            <Link
              to="/explore"
              className="border border-[#092C2B]/25 bg-transparent px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#092C2B] transition-colors hover:bg-[#092C2B] hover:text-[#F3F1E8]"
            >
              Full Explorer →
            </Link>
          </div>
        </div>

        {/* Category Tabs & Search Bar */}
        <div
          id="categories"
          className="mt-10 scroll-mt-20 flex flex-col justify-between gap-4 border-y border-[#092C2B]/20 py-4 lg:flex-row lg:items-center"
        >
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Event categories"
          >
            {EVENT_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onCategoryChange(category)}
                  className={`inline-flex cursor-pointer items-center gap-2 border px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-wider transition-colors duration-150 ${
                    isActive
                      ? 'border-[#092C2B] bg-[#092C2B] text-[#C6FF3D]'
                      : 'border-[#092C2B]/18 bg-[#FAF9F4] text-[#092C2B]/80 hover:border-[#092C2B] hover:text-[#092C2B]'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`text-[10px] ${
                      isActive ? 'text-[#F3F1E8]/80' : 'text-[#092C2B]/50'
                    }`}
                  >
                    {categoryCounts[category]}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#092C2B]/60" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search title, venue, or club..."
              aria-label="Search events by name"
              className="h-10 w-full border border-[#092C2B]/25 bg-[#FAF9F4] pl-9 pr-9 text-sm text-[#092C2B] placeholder:text-[#092C2B]/45 transition-colors focus:border-[#092C2B] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-0.5 text-[#092C2B]/60 transition-colors hover:text-[#092C2B]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Curated Poster Grid or Empty State */}
        {filteredEvents.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event, index) => {
              let variant: PosterCardVariant = 'standard'
              let spanClass = ''

              if (useEditorialGrid) {
                if (index === 0) {
                  variant = 'split'
                  spanClass = 'md:col-span-2 lg:col-span-2'
                } else if (index === 3) {
                  variant = 'dark'
                } else if (index === 6) {
                  variant = 'dark-wide'
                  spanClass = 'lg:col-span-2'
                } else if (index === 7) {
                  variant = 'split'
                  spanClass = 'lg:col-span-2'
                } else if (index === 12) {
                  variant = 'dark'
                } else if (index === 13) {
                  variant = 'dark-wide'
                  spanClass = 'lg:col-span-2'
                } else if (index === 15) {
                  variant = 'split'
                  spanClass = 'lg:col-span-2'
                }
              }

              return (
                <PosterEventCard
                  key={event.id}
                  event={event}
                  index={index}
                  variant={variant}
                  className={spanClass}
                  onSelect={setActiveEvent}
                />
              )
            })}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center justify-center border border-dashed border-[#092C2B]/30 bg-[#FAF9F4] px-6 py-16 text-center">
            <Search className="h-7 w-7 text-[#092C2B]/50" />
            <h3 className="mt-4 font-display text-xl font-bold text-[#092C2B]">
              No matching posters found
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-[#092C2B]/70">
              No campus events matched{' '}
              {searchQuery ? `"${searchQuery}"` : 'your current filter'}{' '}
              {selectedCategory !== 'All' ? `in ${selectedCategory}` : ''}.
            </p>
            <Button
              variant="teal"
              size="sm"
              onClick={resetFilters}
              className="mt-5"
            >
              Reset Filters
            </Button>
          </div>
        )}
      </div>

      <EventDetailModal
        event={activeEvent}
        onClose={() => setActiveEvent(null)}
      />
    </section>
  )
}
