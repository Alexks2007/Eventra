import { Building2, MapPin } from 'lucide-react'
import { motion } from 'motion/react'
import type { Venue } from '../../types/venue'

interface VenueCardProps {
  venue: Venue
  index: number
}

export function VenueCard({ venue, index }: VenueCardProps) {
  const isFeaturedLocation =
    venue.building === 'Hackathon / Event Venues' ||
    venue.building === 'Outdoor Venue'

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.025, 0.2) }}
      className="flex flex-col justify-between border border-[#092C2B]/20 bg-[#FAF9F4] p-5 text-[#092C2B] transition-colors duration-200 hover:border-[#092C2B]"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${
              isFeaturedLocation
                ? 'bg-[#092C2B] text-[#C6FF3D]'
                : 'border border-[#092C2B]/20 bg-[#F3F1E8] text-[#092C2B]'
            }`}
          >
            {venue.venueType}
          </span>

          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]/75">
            <span
              className={`h-1.5 w-1.5 ${
                venue.status === 'active' ? 'bg-[#092C2B]' : 'bg-[#092C2B]/30'
              }`}
            />
            {venue.status}
          </span>
        </div>

        <h3 className="mt-4 font-display text-xl font-extrabold leading-tight tracking-[-0.02em] text-[#092C2B]">
          {venue.name}
        </h3>

        <div className="mt-2 flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#092C2B]/65">
          <Building2 className="h-3.5 w-3.5 shrink-0" />
          <span>{venue.building}</span>
        </div>

        {venue.description && (
          <p className="mt-3 text-sm leading-relaxed text-[#092C2B]/75">
            {venue.description}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#092C2B]/12 pt-3 font-mono text-[10px] uppercase tracking-wider text-[#092C2B]/60">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3 w-3" />
          Registered Campus Venue
        </span>
        <span>#{venue.id}</span>
      </div>
    </motion.article>
  )
}

