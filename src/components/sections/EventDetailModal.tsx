import { Calendar, Clock, MapPin, ShieldCheck, Users, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { getCampusEventOrganizer } from '../../lib/formatters'
import type { CampusEvent } from '../../types/event'
import { CategoryBadge, StatusBadge } from '../ui/Badge'
import { Button, LinkButton } from '../ui/Button'
import { EventImage } from '../ui/EventImage'

interface EventDetailModalProps {
  event: CampusEvent | null
  onClose: () => void
}

export function EventDetailModal({ event, onClose }: EventDetailModalProps) {
  useEffect(() => {
    if (!event) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [event, onClose])

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C2B]/75 p-4 backdrop-blur-xs"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl overflow-hidden border-2 border-[#092C2B] bg-[#F3F1E8] text-[#092C2B] shadow-2xl"
          >
            <div className="relative aspect-[16/8] w-full border-b border-[#092C2B]/20">
              <EventImage
                src={event.imageUrl}
                alt={event.imageAlt}
                category={event.category}
                priority
              />
              <div className="absolute left-4 top-4 flex items-center gap-2">
                <CategoryBadge category={event.category} />
                <StatusBadge status={event.status} />
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close event preview"
                className="absolute right-4 top-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#F3F1E8]/25 bg-[#092C2B] text-[#F3F1E8] transition-colors hover:bg-[#C6FF3D] hover:text-[#092C2B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-7">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#092C2B]/65">
                {getCampusEventOrganizer(event)}
              </p>
              <h3
                id="event-modal-title"
                className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#092C2B] sm:text-3xl"
              >
                {event.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#092C2B]/80">
                {event.summary}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 border border-[#092C2B]/15 bg-[#FAF9F4] p-4 sm:grid-cols-2">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#092C2B]">
                  <Calendar className="h-4 w-4 shrink-0 text-[#092C2B]" />
                  <span>{event.date}</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#092C2B]">
                  <Clock className="h-4 w-4 shrink-0 text-[#092C2B]" />
                  <span>{event.time}</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs font-semibold text-[#092C2B]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <div>
                    <span>{event.venue}</span>
                    {event.venueSelection?.mode === 'registered' && (
                      <span className="mt-0.5 block font-mono text-[10px] font-medium uppercase tracking-wider text-[#092C2B]/60">
                        {event.venueSelection.building} •{' '}
                        {event.venueSelection.venueType}
                      </span>
                    )}
                    {event.venueSelection?.mode === 'custom' && (
                      <span className="mt-0.5 block font-mono text-[10px] font-medium uppercase tracking-wider text-[#092C2B]/60">
                        Custom Event Venue
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#092C2B]">
                  <Users className="h-4 w-4 shrink-0 text-[#092C2B]" />
                  <span>
                    {event.teamSize ? `${event.teamSize} • ` : ''}
                    {event.seatsInfo}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#092C2B]/15 pt-5 sm:flex-row sm:items-center">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#092C2B]/70">
                  <ShieldCheck className="h-4 w-4 text-[#092C2B]" />
                  Registration opens via student portal
                </span>
                <div className="flex items-center gap-2.5">
                  <Button variant="ghost" size="sm" onClick={onClose}>
                    Close
                  </Button>
                  <LinkButton
                    to={event.fromDatabase ? `/events/${event.id}` : '/login'}
                    variant="lime"
                    size="md"
                  >
                    {event.fromDatabase ? 'Open Event Page' : 'Sign In to Register'}
                  </LinkButton>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
