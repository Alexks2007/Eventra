import { Bookmark, Calendar, MapPin, Users } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import {
  formatEventDate,
  formatTime,
  getEventOrganisationInfo,
  getEventVenueName,
  getRegistrationAvailability,
} from '../../lib/formatters'
import type { EventRecord } from '../../types/database'
import { EventImage } from '../ui/EventImage'
import { EventDateBadge } from './EventDateBadge'

interface EventCardProps {
  event: EventRecord
  isBookmarked?: boolean
  onToggleBookmark?: (eventId: string) => void
  index?: number
}

export function EventCard({
  event,
  isBookmarked = false,
  onToggleBookmark,
  index = 0,
}: EventCardProps) {
  const availability = getRegistrationAvailability(event)
  const venueName = getEventVenueName(event)
  const orgInfo = getEventOrganisationInfo(event)

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.18) }}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-[#092C2B]/12 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#092C2B]/25 hover:shadow-md"
    >
      {onToggleBookmark && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            onToggleBookmark(event.id)
          }}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark event'}
          className={`absolute right-3 top-3 z-10 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
            isBookmarked
              ? 'border-[#092C2B] bg-[#C6FF3D] text-[#092C2B]'
              : 'border-[#092C2B]/15 bg-white/95 text-[#092C2B] hover:bg-[#F3F1E8]'
          }`}
        >
          <Bookmark
            className="h-4 w-4"
            fill={isBookmarked ? 'currentColor' : 'none'}
          />
        </button>
      )}

      <Link
        to={`/events/${event.id}`}
        className="flex h-full flex-col focus:outline-none"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#092C2B]/10">
          <EventImage
            src={event.poster_url}
            alt={event.title}
            category={event.category}
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-[#092C2B]/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F3F1E8]">
              {event.category}
            </span>
            <span
              className={`rounded-md px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                availability.tone === 'open'
                  ? 'bg-[#C6FF3D] text-[#092C2B]'
                  : availability.tone === 'warning'
                    ? 'bg-[#C6FF3D] text-[#092C2B]'
                    : 'bg-[#F3F1E8] text-[#315453]'
              }`}
            >
              {availability.label}
            </span>
          </div>
          <EventDateBadge
            isoDate={event.event_date}
            rounded
            className="absolute bottom-3 left-3"
          />
        </div>

        <div className="flex flex-1 flex-col p-5">
          <p className="font-mono text-[11px] font-medium text-[#315453]">
            {orgInfo.name}
            {orgInfo.department ? ` (${orgInfo.department})` : ''}
          </p>

          <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-[#092C2B] group-hover:underline">
            {event.title}
          </h3>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#315453]">
            {event.description}
          </p>

          <div className="mt-auto space-y-2 border-t border-[#092C2B]/10 pt-4 text-xs text-[#315453]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#092C2B]">
                <Calendar className="h-3.5 w-3.5 text-[#092C2B]/70" />
                {formatEventDate(event.event_date)} •{' '}
                {formatTime(event.start_time)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#092C2B]/70" />
                <span className="truncate">{venueName}</span>
              </span>

              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-medium text-[#092C2B]">
                <Users className="h-3 w-3" />
                {event.registration_type === 'team'
                  ? `${event.min_team_size}–${event.max_team_size} / team`
                  : `${event.registration_count ?? 0}/${event.max_participants}`}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  )
}
