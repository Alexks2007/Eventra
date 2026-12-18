import { motion } from 'motion/react'

const PLATFORM_ROLES = [
  {
    index: '01',
    role: 'Students',
    title: 'One Feed, Zero Missed Deadlines',
    description:
      'Explore technical labs, hackathons, cultural nights, and athletics in a single organized schedule—plus form teams on TeamUp.',
  },
  {
    index: '02',
    role: 'Student Coordinators',
    title: 'Publish & Run Club Events Cleanly',
    description:
      'Manage capacities, venues, and participant updates from one central workspace instead of scattered forms and spreadsheets.',
  },
  {
    index: '03',
    role: 'Assigned Faculty',
    title: 'Transparent Departmental Oversight',
    description:
      'Review club proposals, track verified campus attendance, and keep departmental event calendars coordinated.',
  },
]

export function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-16 bg-[#092C2B] py-20 text-[#F3F1E8] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-[#F3F1E8]/18 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C6FF3D]">
              07 // About EVENTRA
            </p>
            <h2 className="mt-3 font-display text-4xl font-extrabold leading-[0.98] tracking-[-0.03em] text-[#F3F1E8] sm:text-5xl">
              Built for campus life,{' '}
              <span className="font-serif italic font-normal text-[#C6FF3D]">
                not spreadsheets.
              </span>
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-[#F3F1E8]/75 sm:text-base lg:col-span-5">
            EVENTRA brings campus events, student activities, and collaboration
            opportunities together—connecting students, club coordinators, and
            faculty under one roof.
          </p>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#F3F1E8]/18 md:grid-cols-3 md:divide-x md:divide-y-0">
          {PLATFORM_ROLES.map((item, idx) => (
            <motion.div
              key={item.index}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="py-8 md:px-7 md:first:pl-0 md:last:pr-0"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#C6FF3D]">
                  {item.index}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F3F1E8]/55">
                  {item.role}
                </span>
              </div>

              <h3 className="mt-5 font-display text-xl font-bold leading-snug text-[#F3F1E8]">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#F3F1E8]/75">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
