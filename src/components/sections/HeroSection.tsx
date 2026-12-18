import { ArrowDownRight, ArrowUpRight, Search, Users, X } from 'lucide-react'
import { motion } from 'motion/react'
import { CAMPUS_EVENTS } from '../../data/events'
import type { CampusEvent } from '../../types/event'
import { AnchorButton, Button } from '../ui/Button'
import { EventImage } from '../ui/EventImage'

interface HeroSectionProps {
  leadEvent?: CampusEvent
  searchQuery?: string
  onSearchChange?: (value: string) => void
}

const COLLAGE_TILES = [
  {
    src: '/images/events/iedc-hacksus.jpg',
    alt: 'Indian engineering college students collaborating with laptops at a campus hackathon',
    label: 'Hackathons',
    caption: '42-Hr Buildathons',
    spanClass: 'col-span-2 sm:col-span-7',
    aspectClass: 'aspect-[16/10] sm:aspect-[16/11]',
  },
  {
    src: '/images/events/pravahaa-step-up.jpg',
    alt: 'Indian college dance crew performing a choreographed routine on an outdoor fest stage',
    label: 'Cultural Fests',
    caption: 'Stage & Choreography',
    spanClass: 'col-span-1 sm:col-span-5',
    aspectClass: 'aspect-[4/3] sm:aspect-auto sm:h-full',
  },
  {
    src: '/images/events/ieee-circuitverse.jpg',
    alt: 'Indian engineering students testing circuit boards and instruments in a campus electronics lab',
    label: 'Tech Labs',
    caption: 'Hardware & Workshops',
    spanClass: 'col-span-1 sm:col-span-5',
    aspectClass: 'aspect-[4/3] sm:aspect-[16/11]',
  },
  {
    src: '/images/events/malhaar-voice-hunt-27.jpg',
    alt: 'Indian college students singing with acoustic guitar at an open-air amphitheatre music contest',
    label: 'Music & Stages',
    caption: 'Amphitheatre Nights',
    spanClass: 'col-span-2 sm:col-span-7',
    aspectClass: 'aspect-[16/10] sm:aspect-[16/10]',
  },
]

export function HeroSection({
  leadEvent,
  searchQuery = '',
  onSearchChange,
}: HeroSectionProps) {
  const nextEvent = leadEvent ?? CAMPUS_EVENTS[0]

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const discoverEl = document.getElementById('discover')
    if (discoverEl) {
      discoverEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <section className="border-b border-[#F3F1E8]/15 bg-[#092C2B] text-[#F3F1E8]">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-10 lg:px-8 lg:pb-24">
        {/* Top Campus Platform Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3F1E8]/12 pb-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#F3F1E8]/70">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[#C6FF3D]" />
            <span>RSET Campus Event Platform</span>
          </div>
          <span className="hidden text-[#F3F1E8]/60 sm:inline">
            Technical • Hackathons • Culture • Clubs
          </span>
        </div>

        {/* Asymmetric Campus Hero Composition */}
        <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:mt-11 lg:grid-cols-12 lg:gap-12">
          {/* Left Typographic & Action Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 border border-[#C6FF3D]/35 bg-[#061F1E] px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#C6FF3D]">
              Discover • Register • Collaborate
            </span>

            <h1 className="mt-5 font-display text-3xl font-extrabold leading-[1.06] tracking-[-0.025em] text-[#F3F1E8] sm:text-4xl lg:text-[3.05rem]">
              <span className="block">Everything Happening,</span>
              <span className="mt-1 block text-[#C6FF3D]">
                All in One Place.
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#F3F1E8]/80 sm:text-[17px]">
              Discover campus events, register for opportunities, and find your
              team — all through one platform.
            </p>

            {/* Integrated Search Bar */}
            {onSearchChange && (
              <form
                onSubmit={handleHeroSearchSubmit}
                className="mt-7 max-w-xl"
              >
                <div className="flex flex-col gap-2 border border-[#F3F1E8]/22 bg-[#061F1E] p-1.5 transition-colors focus-within:border-[#C6FF3D] sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C6FF3D]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder="Search events by name, club, or venue..."
                      aria-label="Search campus events"
                      className="h-10 w-full bg-transparent pl-9 pr-8 text-sm text-[#F3F1E8] placeholder:text-[#F3F1E8]/45 focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => onSearchChange('')}
                        aria-label="Clear hero search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#F3F1E8]/60 hover:text-[#C6FF3D]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <Button
                    type="submit"
                    variant="pearl"
                    size="md"
                    className="h-10 shrink-0 px-5"
                  >
                    Find Events
                  </Button>
                </div>
              </form>
            )}

            {/* Primary & Secondary Actions */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <AnchorButton href="#discover" variant="lime" size="lg">
                Explore Events
                <ArrowDownRight className="h-4 w-4" />
              </AnchorButton>
              <AnchorButton href="#teamup" variant="outline-light" size="lg">
                <Users className="h-4 w-4" />
                TeamUp
              </AnchorButton>
            </div>

            {/* Upcoming Campus Highlight Strip */}
            <a
              href="#discover"
              className="group mt-9 flex items-center justify-between gap-4 border border-[#F3F1E8]/15 bg-[#061F1E]/75 px-4 py-3.5 transition-colors hover:border-[#C6FF3D]/60"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#F3F1E8]/65">
                  <span className="bg-[#C6FF3D] px-1.5 py-0.5 font-semibold text-[#092C2B]">
                    Next Up
                  </span>
                  <span>{nextEvent.date}</span>
                  <span>•</span>
                  <span className="truncate">{nextEvent.organizer}</span>
                </div>
                <p className="mt-1.5 truncate font-display text-sm font-bold text-[#F3F1E8] transition-colors group-hover:text-[#C6FF3D] sm:text-base">
                  {nextEvent.title}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-[#F3F1E8]/60">
                  {nextEvent.venue} • {nextEvent.seatsInfo}
                </p>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-[#F3F1E8]/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C6FF3D]" />
            </a>
          </motion.div>

          {/* Right Cohesive Campus-Event Photography Collage */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-12">
              {COLLAGE_TILES.map((tile) => (
                <div
                  key={tile.label}
                  className={`group relative overflow-hidden border border-[#F3F1E8]/20 bg-[#061F1E] ${tile.spanClass} ${tile.aspectClass}`}
                >
                  <EventImage
                    src={tile.src}
                    alt={tile.alt}
                    category={tile.label}
                    priority
                    className="transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#092C2B]/85 via-[#092C2B]/15 to-transparent" />
                  <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
                    <div>
                      <span className="inline-block bg-[#C6FF3D] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#092C2B]">
                        {tile.label}
                      </span>
                      <p className="mt-1 font-display text-xs font-bold text-[#F3F1E8] sm:text-sm">
                        {tile.caption}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
