import { ArrowUpRight, Building2, UserCheck, Users } from 'lucide-react'
import { motion } from 'motion/react'
import type { Organization } from '../../types/organization'

interface OrganizationCardProps {
  organization: Organization
  index: number
  onSelect: (organization: Organization) => void
}

export function OrganizationCard({
  organization,
  index,
  onSelect,
}: OrganizationCardProps) {
  const isAssociation = organization.type === 'Department Association'
  const isActive = organization.status === 'active'

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.025, 0.2) }}
      className="group flex flex-col border border-[#F3F1E8]/25 bg-[#F3F1E8] text-[#092C2B] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C6FF3D]"
    >
      <button
        type="button"
        onClick={() => onSelect(organization)}
        className="flex h-full w-full cursor-pointer flex-col justify-between p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D]"
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${
                isAssociation
                  ? 'bg-[#092C2B] text-[#C6FF3D]'
                  : 'border border-[#092C2B]/20 bg-[#FAF9F4] text-[#092C2B]/80'
              }`}
            >
              {organization.type}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                isActive ? 'text-[#092C2B]' : 'text-[#092C2B]/50'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 ${
                  isActive ? 'bg-[#092C2B]' : 'bg-[#092C2B]/35'
                }`}
              />
              {organization.status}
            </span>
          </div>

          <h3 className="mt-4 font-display text-xl font-extrabold leading-tight tracking-[-0.02em] text-[#092C2B]">
            {organization.name}
          </h3>

          {organization.department ? (
            <div className="mt-2.5 inline-flex items-center gap-1.5 border border-[#092C2B]/20 bg-[#FAF9F4] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
              <Building2 className="h-3 w-3 text-[#092C2B]/70" />
              <span>Dept: {organization.department}</span>
            </div>
          ) : (
            <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#092C2B]/55">
              Campus-Wide Body
            </p>
          )}
        </div>

        <div className="mt-6 border-t border-[#092C2B]/15 pt-3.5">
          <div className="flex items-end justify-between gap-2">
            <div className="space-y-1 font-mono text-[10px] text-[#092C2B]/70">
              <div className="flex items-center gap-1.5">
                <UserCheck className="h-3 w-3 shrink-0" />
                <span className="truncate">
                  Faculty:{' '}
                  {organization.assignedFaculty
                    ? organization.assignedFaculty.name
                    : 'Unassigned'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="h-3 w-3 shrink-0" />
                <span className="truncate">
                  Coordinators:{' '}
                  {organization.assignedCoordinators.length > 0
                    ? organization.assignedCoordinators
                        .map((coord) => coord.name)
                        .join(', ')
                    : 'Unassigned'}
                </span>
              </div>
            </div>

            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center bg-[#092C2B] text-[#F3F1E8] transition-colors group-hover:bg-[#C6FF3D] group-hover:text-[#092C2B]">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </button>
    </motion.article>
  )
}
