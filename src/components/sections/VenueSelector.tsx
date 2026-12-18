import { Check, MapPin, PenLine, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { VENUE_GROUPS, VENUES } from '../../data/venues'
import type { EventVenueSelection, Venue, VenueGroup } from '../../types/venue'

interface VenueSelectorProps {
  value: EventVenueSelection
  onChange: (selection: EventVenueSelection) => void
  error?: string
}

export function VenueSelector({ value, onChange, error }: VenueSelectorProps) {
  const [venueSearch, setVenueSearch] = useState('')

  const activeVenues = useMemo(
    () => VENUES.filter((v) => v.status === 'active'),
    [],
  )

  const groupedVenues = useMemo(() => {
    const query = venueSearch.trim().toLowerCase()
    const filtered = query
      ? activeVenues.filter(
          (v) =>
            v.name.toLowerCase().includes(query) ||
            v.building.toLowerCase().includes(query) ||
            v.venueType.toLowerCase().includes(query),
        )
      : activeVenues

    const groups: { group: VenueGroup; items: Venue[] }[] = []
    for (const group of VENUE_GROUPS) {
      if (group === 'All') continue
      const items = filtered.filter((v) => v.building === group)
      if (items.length > 0) {
        groups.push({ group, items })
      }
    }
    return groups
  }, [activeVenues, venueSearch])

  const switchToRegistered = () => {
    const fallback = activeVenues[0]
    onChange({
      mode: 'registered',
      venueId: fallback.id,
      venueName: fallback.name,
      building: fallback.building,
      venueType: fallback.venueType,
    })
  }

  const switchToCustom = () => {
    onChange({
      mode: 'custom',
      venueName: value.mode === 'custom' ? value.venueName : '',
      locationDetails: value.mode === 'custom' ? value.locationDetails : '',
    })
  }

  const selectRegisteredVenue = (venue: Venue) => {
    onChange({
      mode: 'registered',
      venueId: venue.id,
      venueName: venue.name,
      building: venue.building,
      venueType: venue.venueType,
    })
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 border border-[#092C2B]/25 bg-[#FAF9F4]">
        <button
          type="button"
          onClick={switchToRegistered}
          className={`flex cursor-pointer items-center justify-center gap-2 px-3 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
            value.mode === 'registered'
              ? 'bg-[#092C2B] text-[#C6FF3D]'
              : 'text-[#092C2B]/75 hover:bg-[#092C2B]/[0.05]'
          }`}
        >
          <MapPin className="h-3.5 w-3.5" />
          Select Existing Venue
        </button>

        <button
          type="button"
          onClick={switchToCustom}
          className={`flex cursor-pointer items-center justify-center gap-2 border-l border-[#092C2B]/20 px-3 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
            value.mode === 'custom'
              ? 'bg-[#092C2B] text-[#C6FF3D]'
              : 'text-[#092C2B]/75 hover:bg-[#092C2B]/[0.05]'
          }`}
        >
          <PenLine className="h-3.5 w-3.5" />
          Add Custom Venue
        </button>
      </div>

      {value.mode === 'registered' ? (
        <div className="border border-[#092C2B]/20 bg-[#FAF9F4]">
          <div className="relative border-b border-[#092C2B]/15">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#092C2B]/55" />
            <input
              type="text"
              value={venueSearch}
              onChange={(e) => setVenueSearch(e.target.value)}
              placeholder="Filter registered venues by name or building..."
              aria-label="Filter registered venues"
              className="h-9 w-full bg-transparent pl-9 pr-3 text-xs text-[#092C2B] placeholder:text-[#092C2B]/45 focus:outline-none"
            />
          </div>

          <div className="max-h-52 divide-y divide-[#092C2B]/10 overflow-y-auto">
            {groupedVenues.length > 0 ? (
              groupedVenues.map(({ group, items }) => (
                <div key={group}>
                  <div className="sticky top-0 bg-[#F3F1E8] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#092C2B]/70">
                    {group}
                  </div>
                  <div className="divide-y divide-[#092C2B]/10">
                    {items.map((venue) => {
                      const isSelected = value.venueId === venue.id
                      return (
                        <button
                          key={venue.id}
                          type="button"
                          onClick={() => selectRegisteredVenue(venue)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors ${
                            isSelected
                              ? 'bg-[#092C2B] text-[#F3F1E8]'
                              : 'bg-[#FAF9F4] text-[#092C2B] hover:bg-[#F3F1E8]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold">{venue.name}</p>
                            {venue.description && (
                              <p
                                className={`mt-0.5 truncate text-[11px] ${
                                  isSelected
                                    ? 'text-[#F3F1E8]/75'
                                    : 'text-[#092C2B]/65'
                                }`}
                              >
                                {venue.description}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span
                              className={`px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider ${
                                isSelected
                                  ? 'bg-[#C6FF3D] text-[#092C2B]'
                                  : 'border border-[#092C2B]/20 text-[#092C2B]/70'
                              }`}
                            >
                              {venue.venueType}
                            </span>
                            {isSelected && (
                              <Check className="h-3.5 w-3.5 text-[#C6FF3D]" />
                            )}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))
            ) : (
              <p className="px-3 py-6 text-center text-xs text-[#092C2B]/65">
                No registered venues match &ldquo;{venueSearch}&rdquo;. Switch to{' '}
                <strong>Add Custom Venue</strong> to enter a one-off location.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3 border border-[#092C2B]/20 bg-[#FAF9F4] p-3.5">
          <div>
            <label
              htmlFor="custom-venue-name"
              className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
            >
              Custom Venue Name *
            </label>
            <input
              id="custom-venue-name"
              type="text"
              value={value.venueName}
              onChange={(e) =>
                onChange({
                  ...value,
                  venueName: e.target.value,
                })
              }
              placeholder="e.g., Central Courtyard / Robotics Lab"
              className="mt-1.5 h-9 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B] placeholder:text-[#092C2B]/40 focus:border-[#092C2B] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="custom-venue-details"
              className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]/75"
            >
              Location Details (Optional)
            </label>
            <input
              id="custom-venue-details"
              type="text"
              value={value.locationDetails ?? ''}
              onChange={(e) =>
                onChange({
                  ...value,
                  locationDetails: e.target.value,
                })
              }
              placeholder="e.g., Ground Floor East Wing, Near Library"
              className="mt-1.5 h-9 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B] placeholder:text-[#092C2B]/40 focus:border-[#092C2B] focus:outline-none"
            />
          </div>

          <p className="font-mono text-[10px] leading-relaxed text-[#092C2B]/65">
            Saved only with this event. Custom venues are not added to the
            permanent campus Venues directory.
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="font-mono text-xs font-semibold text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
