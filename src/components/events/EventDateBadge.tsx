import { getEventDateBadgeParts } from '../../lib/formatters'

interface EventDateBadgeProps {
  isoDate?: string | null
  displayDate?: string | null
  rounded?: boolean
  className?: string
}

/**
 * Unified calendar-style date badge displayed on event cards across EVENTRA.
 * Renders a small Neon Lime month, prominent Soft Pearl 2-digit day, and subtle year
 * over a Deep Midnight Teal background.
 */
export function EventDateBadge({
  isoDate,
  displayDate,
  rounded = false,
  className = '',
}: EventDateBadgeProps) {
  const { month, day, year } = getEventDateBadgeParts(isoDate, displayDate)

  return (
    <div
      className={`inline-flex min-w-[54px] flex-col items-center justify-center border border-[#F3F1E8]/25 bg-[#092C2B] px-2.5 py-2 text-center shadow-sm ${
        rounded ? 'rounded-md' : ''
      } ${className}`}
    >
      <span className="block font-mono text-[9px] font-bold uppercase leading-none tracking-[0.18em] text-[#C6FF3D]">
        {month}
      </span>
      <span className="mt-1 block font-display text-2xl font-extrabold leading-none tracking-tight text-[#F3F1E8] tabular-nums">
        {day}
      </span>
      {year && (
        <span className="mt-1 block font-mono text-[9px] font-medium leading-none tracking-[0.14em] text-[#F3F1E8]/75 tabular-nums">
          {year}
        </span>
      )}
    </div>
  )
}
