import { ArrowRight, ArrowUpRight, Code2, UserPlus, Users } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TEAMUP_PREVIEWS } from '../../data/events'
import { LinkButton } from '../ui/Button'

type TeamFilter = 'All' | 'Hackathons' | 'Technical'

export function TeamUpSection() {
  const [filter, setFilter] = useState<TeamFilter>('All')

  const visibleTeams =
    filter === 'All'
      ? TEAMUP_PREVIEWS
      : TEAMUP_PREVIEWS.filter((team) => team.category === filter)

  return (
    <section
      id="teamup"
      className="scroll-mt-16 border-b border-[#092C2B]/15 bg-[#F3F1E8] py-20 text-[#092C2B] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-[#092C2B]/20 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 bg-[#092C2B] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C6FF3D]">
              <UserPlus className="h-3.5 w-3.5" />
              04 // TeamUp Community
            </div>

            <h2 className="mt-4 font-display text-4xl font-extrabold leading-[0.98] tracking-[-0.03em] text-[#092C2B] sm:text-5xl">
              Build your crew.{' '}
              <span className="font-serif italic font-normal">
                Ship together.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm leading-relaxed text-[#092C2B]/80 sm:text-base">
              Need a designer for a 24-hour buildathon, a firmware coder for
              robotics, or a cryptographer for CTF? TeamUp connects students
              looking for teammates across every campus department.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <LinkButton to="/teamup" variant="teal" size="md">
                Explore TeamUp
                <ArrowRight className="h-4 w-4 text-[#C6FF3D]" />
              </LinkButton>
              <LinkButton to="/login" variant="outline-dark" size="md">
                Post Squad Opening
              </LinkButton>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#092C2B]">
            <span className="h-2 w-2 bg-[#092C2B]" />
            <span>Open Student Squads</span>
          </div>

          <div className="flex items-center gap-1.5">
            {(['All', 'Hackathons', 'Technical'] as TeamFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`cursor-pointer border px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                  filter === tab
                    ? 'border-[#092C2B] bg-[#092C2B] text-[#C6FF3D]'
                    : 'border-[#092C2B]/20 bg-[#FAF9F4] text-[#092C2B]/75 hover:border-[#092C2B]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleTeams.map((team, idx) => (
            <motion.div
              key={team.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="flex flex-col justify-between border border-[#092C2B] bg-[#092C2B] p-6 text-[#F3F1E8]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[#F3F1E8]/15 pb-3.5">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[#C6FF3D]">
                    {team.eventTitle}
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-[#C6FF3D] px-2 py-0.5 font-mono text-[10px] font-bold text-[#092C2B]">
                    <Users className="h-3 w-3" />
                    {team.currentMembers}/{team.maxMembers}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-xl font-extrabold tracking-tight text-[#F3F1E8]">
                  {team.teamName}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[#F3F1E8]/75">
                  {team.note}
                </p>

                <div className="mt-5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F3F1E8]/60">
                    <Code2 className="h-3 w-3 text-[#C6FF3D]" />
                    Looking for
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {team.lookingFor.map((role) => (
                      <span
                        key={role}
                        className="border border-[#C6FF3D]/40 bg-[#061F1E] px-2.5 py-1 font-mono text-[11px] font-medium text-[#C6FF3D]"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#F3F1E8]/15 pt-4">
                <span className="font-mono text-xs text-[#F3F1E8]/70">
                  Lead {team.leadHandle}
                </span>
                <Link
                  to="/teamup"
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C6FF3D] transition-colors hover:underline"
                >
                  Connect
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
