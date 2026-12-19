import { AlertCircle, Calendar, Plus, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { EVENT_CATEGORIES } from '../../data/events'
import { ORGANIZATIONS } from '../../data/organizations'
import { formatVenueLabel, VENUES } from '../../data/venues'
import type { CampusEvent, EventCategory } from '../../types/event'
import type { EventVenueSelection } from '../../types/venue'
import { Button } from '../ui/Button'
import { VenueSelector } from './VenueSelector'

interface CreateEventModalProps {
  open: boolean
  onClose: () => void
  onCreateEvent: (newEvent: CampusEvent) => void
}

const DEFAULT_IMAGES: Record<Exclude<EventCategory, 'All'>, string> = {
  Technical:
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80',
  Hackathon:
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
  Workshop:
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
  Cultural:
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
  Music:
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
  Dance:
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
  Sports:
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
  'Social Impact':
    'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80',
  Debate:
    'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80',
  Quiz:
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',
}

export function CreateEventModal({
  open,
  onClose,
  onCreateEvent,
}: CreateEventModalProps) {
  const activeOrgs = ORGANIZATIONS.filter((o) => o.status === 'active')
  const firstVenue = VENUES[0]

  const [title, setTitle] = useState('')
  const [category, setCategory] =
    useState<Exclude<EventCategory, 'All'>>('Workshop')
  const [organizationId, setOrganizationId] = useState(activeOrgs[0]?.id ?? '')
  const [date, setDate] = useState('Feb 24, 2027')
  const [time, setTime] = useState('10:00 AM')
  const [summary, setSummary] = useState('')
  const [venueSelection, setVenueSelection] = useState<EventVenueSelection>({
    mode: 'registered',
    venueId: firstVenue.id,
    venueName: firstVenue.name,
    building: firstVenue.building,
    venueType: firstVenue.venueType,
  })
  const [formError, setFormError] = useState('')
  const [venueError, setVenueError] = useState('')
  const [submissionCount, setSubmissionCount] = useState(1)

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    setVenueError('')

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setFormError('Please enter an event title.')
      return
    }

    if (
      venueSelection.mode === 'custom' &&
      venueSelection.venueName.trim().length === 0
    ) {
      setVenueError('Please enter a custom venue name before submitting.')
      return
    }

    const selectedOrg = activeOrgs.find((org) => org.id === organizationId)
    if (!selectedOrg) {
      setFormError('Please select a campus organization.')
      return
    }

    const normalizedVenueSelection: EventVenueSelection =
      venueSelection.mode === 'custom'
        ? {
            mode: 'custom',
            venueName: venueSelection.venueName.trim(),
            locationDetails: venueSelection.locationDetails?.trim() || undefined,
          }
        : venueSelection

    const organizerLabel = selectedOrg.name

    const createdEvent: CampusEvent = {
      id: `session-${submissionCount}`,
      title: trimmedTitle,
      category,
      date: date.trim() || 'TBD',
      time: time.trim() || 'TBD',
      venue: formatVenueLabel(normalizedVenueSelection),
      venueSelection: normalizedVenueSelection,
      organizer: organizerLabel,
      organizationId: selectedOrg.id,
      status: 'Registration Open',
      seatsInfo: 'Open registration',
      summary:
        summary.trim() ||
        `Hosted by ${organizerLabel} at ${formatVenueLabel(normalizedVenueSelection)}.`,
      imageUrl: DEFAULT_IMAGES[category],
      imageAlt: `${trimmedTitle} campus event preview`,
    }

    onCreateEvent(createdEvent)
    setSubmissionCount((count) => count + 1)
    setTitle('')
    setSummary('')
    setVenueError('')
    setFormError('')
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C2B]/80 p-4 backdrop-blur-xs"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-event-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto border-2 border-[#092C2B] bg-[#F3F1E8] text-[#092C2B] shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#092C2B]/20 bg-[#092C2B] px-6 py-4 text-[#F3F1E8]">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C6FF3D]">
                  Coordinator Workflow Preview
                </p>
                <h3
                  id="create-event-modal-title"
                  className="mt-0.5 font-display text-xl font-extrabold text-[#F3F1E8]"
                >
                  Create Campus Event
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close event creation modal"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[#F3F1E8]/25 bg-[#061F1E] text-[#F3F1E8] transition-colors hover:bg-[#C6FF3D] hover:text-[#092C2B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div className="flex items-start gap-2.5 border border-[#092C2B]/20 bg-[#FAF9F4] p-3 text-xs text-[#092C2B]/80">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                <span>
                  Local session preview: events added here appear immediately in
                  Discover Events for this session. For full approval and
                  publication, create events from the Coordinator Portal.
                </span>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="border border-red-700/30 bg-red-50 px-3 py-2 font-mono text-xs font-semibold text-red-800"
                >
                  {formError}
                </p>
              )}

              <div>
                <label
                  htmlFor="event-title-input"
                  className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                >
                  Event Title *
                </label>
                <input
                  id="event-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Campus IoT & Edge AI Workshop"
                  className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-[#FAF9F4] px-3 text-sm text-[#092C2B] placeholder:text-[#092C2B]/40 focus:border-[#092C2B] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="event-org-select"
                    className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                  >
                    Host Organization *
                  </label>
                  <select
                    id="event-org-select"
                    value={organizationId}
                    onChange={(e) => setOrganizationId(e.target.value)}
                    className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-[#FAF9F4] px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
                  >
                    {activeOrgs.map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.name}
                        {org.department ? ` (${org.department})` : ''} —{' '}
                        {org.type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="event-category-select"
                    className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                  >
                    Category *
                  </label>
                  <select
                    id="event-category-select"
                    value={category}
                    onChange={(e) =>
                      setCategory(
                        e.target.value as Exclude<EventCategory, 'All'>,
                      )
                    }
                    className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-[#FAF9F4] px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
                  >
                    {EVENT_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="event-date-input"
                    className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                  >
                    Date
                  </label>
                  <div className="relative mt-1.5">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#092C2B]/55" />
                    <input
                      id="event-date-input"
                      type="text"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="h-10 w-full border border-[#092C2B]/25 bg-[#FAF9F4] pl-9 pr-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="event-time-input"
                    className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                  >
                    Time
                  </label>
                  <input
                    id="event-time-input"
                    type="text"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-[#FAF9F4] px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                  Event Venue *
                </p>
                <VenueSelector
                  value={venueSelection}
                  onChange={(next) => {
                    setVenueError('')
                    setVenueSelection(next)
                  }}
                  error={venueError}
                />
              </div>

              <div>
                <label
                  htmlFor="event-summary-input"
                  className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                >
                  Short Description
                </label>
                <textarea
                  id="event-summary-input"
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Describe the session, competition format, or who should attend..."
                  className="mt-1.5 w-full border border-[#092C2B]/25 bg-[#FAF9F4] p-3 text-sm text-[#092C2B] placeholder:text-[#092C2B]/40 focus:border-[#092C2B] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col-reverse items-stretch justify-end gap-3 border-t border-[#092C2B]/15 pt-4 sm:flex-row sm:items-center">
                <Button type="button" variant="ghost" size="md" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" variant="lime" size="md">
                  <Plus className="h-4 w-4" />
                  Add to Discovery Feed
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
