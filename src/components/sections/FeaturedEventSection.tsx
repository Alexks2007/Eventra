import { ArrowRight, Calendar, Check, MapPin, Trophy } from 'lucide-react'
import { motion } from 'motion/react'
import { FEATURED_EVENT } from '../../data/events'
import { getCampusEventOrganizer } from '../../lib/formatters'
import type { FeaturedEvent } from '../../types/event'
import { StatusBadge } from '../ui/Badge'
import { LinkButton } from '../ui/Button'
import { EventImage } from '../ui/EventImage'

interface FeaturedEventSectionProps {
  featuredEvent?: FeaturedEvent
}

export function FeaturedEventSection({
  featuredEvent = FEATURED_EVENT,
}: FeaturedEventSectionProps) {
  return (
    <section
      id="featured"
      className="scroll-mt-16 border-b border-[#F3F1E8]/15 bg-[#092C2B] py-20 text-[#F3F1E8] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3F1E8]/18 pb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F3F1E8]/70">
          <span className="text-[#C6FF3D]">03 // Featured Editorial</span>
          <span>{featuredEvent.edition}</span>
          <span>{featuredEvent.seatsInfo}</span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mt-8"
        >
          <h2 className="max-w-5xl font-display text-4xl font-extrabold leading-[0.96] tracking-[-0.03em] text-[#F3F1E8] sm:text-5xl lg:text-[4rem]">
            {featuredEvent.title}
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10"
        >
          <div className="relative min-h-[320px] overflow-hidden border border-[#F3F1E8]/20 bg-[#061F1E] lg:col-span-7 lg:min-h-[470px]">
            <EventImage
              src={featuredEvent.imageUrl}
              alt={featuredEvent.imageAlt}
              category={featuredEvent.category}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#092C2B]/80 via-transparent to-transparent" />

            <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2 sm:left-5 sm:top-5">
              <StatusBadge status={featuredEvent.status} />
            </div>

            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 sm:bottom-5 sm:left-5 sm:right-5">
              <span className="inline-flex items-center gap-2 bg-[#C6FF3D] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                <Trophy className="h-3.5 w-3.5" />
                {featuredEvent.prizeOrPerk}
              </span>
              <span className="border border-[#F3F1E8]/25 bg-[#092C2B]/90 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#F3F1E8]">
                {getCampusEventOrganizer(featuredEvent)}
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-base leading-relaxed text-[#F3F1E8]/85 sm:text-lg">
                {featuredEvent.summary}
              </p>

              <div className="mt-7">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C6FF3D]">
                  Summit Tracks
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {featuredEvent.tracks.map((track) => (
                    <span
                      key={track}
                      className="border border-[#F3F1E8]/25 bg-[#061F1E] px-3 py-1 font-mono text-[11px] text-[#F3F1E8]"
                    >
                      {track}
                    </span>
                  ))}
                </div>
              </div>

              <ul className="mt-7 space-y-3 border-t border-[#F3F1E8]/18 pt-6">
                {featuredEvent.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-[#F3F1E8]/90"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF3D]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 border-t border-[#F3F1E8]/18 pt-6">
              <div className="grid grid-cols-1 gap-3 font-mono text-xs text-[#F3F1E8]/85 sm:grid-cols-2">
                <span className="inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4 shrink-0 text-[#C6FF3D]" />
                  {featuredEvent.date}
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-[#C6FF3D]" />
                  {featuredEvent.venue}
                </span>
              </div>

              <div className="mt-6">
                <LinkButton
                  to={
                    featuredEvent.fromDatabase
                      ? `/events/${featuredEvent.id}`
                      : '/login'
                  }
                  variant="lime"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Reserve Summit Pass
                  <ArrowRight className="h-4 w-4" />
                </LinkButton>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
