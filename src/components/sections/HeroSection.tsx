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

export function HeroSection({
  leadEvent,
  searchQuery = '',
  onSearchChange,
}: HeroSectionProps) {
  const nextEvent = leadEvent ?? CAMPUS_EVENTS[0]
  const showcaseEvent =
    CAMPUS_EVENTS.find((e) => e.id === 'malhaar-voice-hunt-27') ??
    CAMPUS_EVENTS[0]

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const discoverEl = document.getElementById('discover')
    if (discoverEl) {
      discoverEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <section className="border-b border-[#F3F1E8]/15 bg-[#092C2B] text-[#F3F1E8]">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pb-24 sm:pt-8 lg:px-8">
        {/* Top Magazine Masthead Rule */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3F1E8]/15 pb-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#F3F1E8]/70">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 bg-[#C6FF3D]" />
            <span>Issue 01 // Spring 2027</span>
          </div>
          <span>RSET Campus Dispatch</span>
          <span className="hidden sm:inline">Curated Campus Listings</span>
        </div>

        {/* Asymmetric Editorial Cover Layout */}
        <div className="mt-10 grid grid-cols-1 items-center gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-10">
          {/* Left Typographic Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6FF3D]">
              Campus Culture &amp; Discovery
            </p>

            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[0.98] tracking-[-0.03em] text-[#F3F1E8] sm:text-5xl lg:text-[3.75rem]">
              Everything Happening,{' '}
              <span className="font-serif italic font-normal tracking-normal text-[#C6FF3D]">
                All in One Place.
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#F3F1E8]/80 sm:text-lg">
              Discover campus events, register for opportunities, and find your
              team — all through one platform.
            </p>

            {onSearchChange && (
              <form
                onSubmit={handleHeroSearchSubmit}
                className="mt-7 flex max-w-lg flex-col gap-2.5 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C6FF3D]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search events by name, club, or venue..."
                    aria-label="Search campus events"
                    className="h-11 w-full border border-[#F3F1E8]/25 bg-[#061F1E] pl-10 pr-9 text-sm text-[#F3F1E8] placeholder:text-[#F3F1E8]/45 focus:border-[#C6FF3D] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      aria-label="Clear hero search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#F3F1E8]/60 hover:text-[#C6FF3D]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <Button type="submit" variant="pearl" size="md" className="h-11">
                  Find Events
                </Button>
              </form>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <AnchorButton href="#discover" variant="lime" size="lg">
                Explore Events
                <ArrowDownRight className="h-4 w-4" />
              </AnchorButton>
              <AnchorButton href="#teamup" variant="outline-light" size="lg">
                <Users className="h-4 w-4" />
                TeamUp
              </AnchorButton>
            </div>

            {/* Flat Editorial Next-Up Ticker */}
            <a
              href="#discover"
              className="group mt-12 flex items-center justify-between gap-4 border-y border-[#F3F1E8]/18 py-4 transition-colors hover:border-[#C6FF3D]/60"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F3F1E8]/60">
                  <span className="text-[#C6FF3D]">Next Up</span>
                  <span>/</span>
                  <span>{nextEvent.date}</span>
                </div>
                <p className="mt-1 truncate font-display text-base font-bold text-[#F3F1E8] transition-colors group-hover:text-[#C6FF3D]">
                  {nextEvent.title}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-[#F3F1E8]/65">
                  {nextEvent.venue} • {nextEvent.seatsInfo}
                </p>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-[#F3F1E8]/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C6FF3D]" />
            </a>
          </motion.div>

          {/* Right Image-Led Asymmetric Collage */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative pb-8 sm:pb-10 lg:pl-6">
              {/* Primary Tall Poster Frame */}
              <div className="relative aspect-[4/4.3] w-full overflow-hidden border border-[#F3F1E8]/20 bg-[#061F1E] sm:w-[88%]">
                <EventImage
                  src="https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80"
                  alt="Students collaborating at a campus event"
                  category="Technical"
                  priority
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#092C2B]/80 via-transparent to-transparent" />

                <div className="absolute left-4 top-4 bg-[#C6FF3D] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#092C2B]">
                  01 // Live Campus Feed
                </div>

                <div className="absolute bottom-4 left-4 right-4 sm:right-28">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F3F1E8]/80">
                    Workshops • Hackathons • Culture • Sports
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-[#F3F1E8]">
                    Every club &amp; department in one index.
                  </p>
                </div>
              </div>

              {/* Offset Secondary Pearl-Framed Poster Cutout */}
              <div className="mt-4 border border-[#092C2B] bg-[#F3F1E8] p-2.5 text-[#092C2B] sm:absolute sm:bottom-0 sm:right-0 sm:mt-0 sm:w-64">
                <div className="aspect-[16/10] overflow-hidden border border-[#092C2B]/15">
                  <EventImage
                    src={showcaseEvent.imageUrl}
                    alt={showcaseEvent.imageAlt}
                    category={showcaseEvent.category}
                    priority
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]/65">
                      {showcaseEvent.date} • {showcaseEvent.venue}
                    </p>
                    <p className="truncate font-display text-xs font-bold text-[#092C2B]">
                      {showcaseEvent.title}
                    </p>
                  </div>
                  <span className="bg-[#092C2B] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#C6FF3D]">
                    Open
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
