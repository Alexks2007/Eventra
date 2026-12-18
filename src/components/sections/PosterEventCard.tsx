import { ArrowUpRight, MapPin, Users } from 'lucide-react'
import { motion } from 'motion/react'
import { getCampusEventOrganizer } from '../../lib/formatters'
import type { CampusEvent } from '../../types/event'
import { CategoryBadge, StatusBadge } from '../ui/Badge'
import { EventImage } from '../ui/EventImage'

export type PosterCardVariant = 'standard' | 'split' | 'dark' | 'dark-wide'

interface PosterEventCardProps {
  event: CampusEvent
  index: number
  variant?: PosterCardVariant
  className?: string
  onSelect: (event: CampusEvent) => void
}

function formatPosterDate(dateStr: string): { day: string; month: string } {
  const parts = dateStr.replace(',', '').split(' ')
  return {
    month: (parts[0] ?? '').toUpperCase(),
    day: parts[1] ?? '',
  }
}

export function PosterEventCard({
  event,
  index,
  variant = 'standard',
  className = '',
  onSelect,
}: PosterEventCardProps) {
  const isWide = variant === 'split' || variant === 'dark-wide'
  const isDark = variant === 'dark' || variant === 'dark-wide'
  const { day, month } = formatPosterDate(event.date)

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.035, 0.2) }}
      className={`group overflow-hidden border transition-all duration-200 hover:-translate-y-0.5 ${
        isDark
          ? 'border-[#092C2B] bg-[#092C2B] text-[#F3F1E8] hover:border-[#C6FF3D]/70'
          : 'border-[#092C2B]/20 bg-[#FAF9F4] text-[#092C2B] hover:border-[#092C2B]'
      } ${className}`}
    >
      <button
        type="button"
        onClick={() => onSelect(event)}
        className={`flex h-full w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D] ${
          isWide ? 'flex-col lg:flex-row' : 'flex-col'
        }`}
      >
        {/* Event Poster Imagery */}
        <div
          className={`relative overflow-hidden ${
            isDark ? 'border-[#F3F1E8]/15' : 'border-[#092C2B]/15'
          } ${
            isWide
              ? 'aspect-[16/10] w-full border-b lg:aspect-auto lg:w-[48%] lg:shrink-0 lg:border-b-0 lg:border-r'
              : 'aspect-[16/10] w-full border-b'
          }`}
        >
          <EventImage
            src={event.imageUrl}
            alt={event.imageAlt}
            category={event.category}
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />

          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <CategoryBadge category={event.category} />
            <StatusBadge status={event.status} />
          </div>

          <div
            className={`absolute bottom-3 left-3 border px-2.5 py-1.5 leading-none ${
              isDark
                ? 'border-[#092C2B] bg-[#C6FF3D] text-[#092C2B]'
                : 'border-[#F3F1E8]/20 bg-[#092C2B] text-[#F3F1E8]'
            }`}
          >
            <span className="block font-display text-lg font-extrabold tracking-tight">
              {day}
            </span>
            <span className="mt-0.5 block font-mono text-[9px] font-semibold tracking-[0.18em]">
              {month}
            </span>
          </div>
        </div>

        {/* Poster Copy & Metadata */}
        <div className={`flex flex-1 flex-col ${isWide ? 'p-6 sm:p-7' : 'p-5'}`}>
          <div
            className={`flex items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
              isDark ? 'text-[#C6FF3D]' : 'text-[#092C2B]/60'
            }`}
          >
            <span className="truncate">{getCampusEventOrganizer(event)}</span>
            <span className="shrink-0">{event.time}</span>
          </div>

          <h3
            className={`mt-2.5 font-display font-extrabold leading-[1.12] tracking-[-0.02em] ${
              isWide ? 'text-2xl sm:text-[1.65rem]' : 'text-xl'
            } ${isDark ? 'text-[#F3F1E8]' : 'text-[#092C2B]'}`}
          >
            {event.title}
          </h3>

          <p
            className={`mt-3 text-sm leading-relaxed ${
              isWide ? 'line-clamp-3' : 'line-clamp-2'
            } ${isDark ? 'text-[#F3F1E8]/75' : 'text-[#092C2B]/75'}`}
          >
            {event.summary}
          </p>

          <div className="mt-auto pt-5">
            <div
              className={`flex items-center justify-between gap-3 border-t pt-3.5 text-xs ${
                isDark
                  ? 'border-[#F3F1E8]/15 text-[#F3F1E8]/85'
                  : 'border-[#092C2B]/12 text-[#092C2B]/80'
              }`}
            >
              <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-medium">
                <MapPin
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isDark ? 'text-[#C6FF3D]' : 'text-[#092C2B]/60'
                  }`}
                />
                <span className="truncate">{event.venue}</span>
              </span>

              <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider">
                {event.teamSize ? (
                  <>
                    <Users className="h-3 w-3" />
                    {event.teamSize}
                  </>
                ) : (
                  event.seatsInfo
                )}
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center transition-colors ${
                    isDark
                      ? 'bg-[#F3F1E8]/10 text-[#C6FF3D] group-hover:bg-[#C6FF3D] group-hover:text-[#092C2B]'
                      : 'bg-[#092C2B]/8 text-[#092C2B] group-hover:bg-[#092C2B] group-hover:text-[#C6FF3D]'
                  }`}
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </span>
            </div>
          </div>
        </div>
      </button>
    </motion.article>
  )
}
