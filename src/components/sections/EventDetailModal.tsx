import { Calendar, Clock, MapPin, Phone, ShieldCheck, Users, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { getCampusEventOrganizer, toCallableTelHref } from '../../lib/formatters'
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

    // Lock background page scroll without altering current window.scrollY
    const prevOverflow = document.body.style.overflow
    const prevPaddingRight = document.body.style.paddingRight
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = prevOverflow
      document.body.style.paddingRight = prevPaddingRight
    }
  }, [event, onClose])

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#092C2B]/75 p-4 backdrop-blur-xs"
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
            className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-2xl flex-col overflow-hidden border-2 border-[#092C2B] bg-[#F3F1E8] text-[#092C2B] shadow-2xl sm:max-h-[90dvh]"
          >
            {/* Scrollable Body with Sticky Header Controls */}
            <div
              data-testid="event-detail-modal-scroll"
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
            >
              <div className="pointer-events-none sticky top-0 z-20 -mb-14 flex items-start justify-between gap-3 p-4">
                <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                  <CategoryBadge category={event.category} />
                  <StatusBadge status={event.status} />
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close event preview"
                  className="pointer-events-auto inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#F3F1E8]/25 bg-[#092C2B] text-[#F3F1E8] shadow-md transition-colors hover:bg-[#C6FF3D] hover:text-[#092C2B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative aspect-[16/8] w-full border-b border-[#092C2B]/20">
                <EventImage
                  src={event.imageUrl}
                  alt={event.imageAlt}
                  category={event.category}
                  priority
                />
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

                {(event.contactPerson || event.contactPhone) && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#092C2B]/15 bg-[#FAF9F4] px-4 py-3">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]/65">
                        Event Contact
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#092C2B]">
                        {event.contactPerson || 'Event Coordinator'}
                      </p>
                    </div>

                    {event.contactPhone &&
                      (() => {
                        const telHref = toCallableTelHref(
                          event.contactPhone,
                          event.isDemoContact,
                        )
                        return telHref ? (
                          <a
                            href={telHref}
                            className="inline-flex items-center gap-1.5 border border-[#092C2B] bg-[#C6FF3D] px-3 py-1.5 font-mono text-xs font-bold text-[#092C2B] transition-colors hover:bg-[#D5FF6B]"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            {event.contactPhone}
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#092C2B]/80">
                            <Phone className="h-3.5 w-3.5 text-[#092C2B]/60" />
                            {event.contactPhone}
                            {event.isDemoContact && (
                              <span className="bg-[#092C2B]/10 px-1.5 py-0.5 text-[9px] uppercase">
                                Demo
                              </span>
                            )}
                          </span>
                        )
                      })()}
                  </div>
                )}
              </div>
            </div>

            {/* Pinned Accessible Modal Footer */}
            <div className="flex shrink-0 flex-col-reverse items-stretch justify-between gap-3 border-t border-[#092C2B]/15 bg-[#F3F1E8] px-6 py-4 sm:flex-row sm:items-center sm:px-7">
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
