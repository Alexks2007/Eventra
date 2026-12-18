import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ORGANIZATION_TYPES, ORGANIZATIONS } from '../../data/organizations'
import type { Organization, OrganizationType } from '../../types/organization'
import { Button } from '../ui/Button'
import { OrganizationCard } from './OrganizationCard'
import { OrganizationDetailModal } from './OrganizationDetailModal'

interface OrganizationsSectionProps {
  organizations?: Organization[]
}

export function OrganizationsSection({
  organizations = ORGANIZATIONS,
}: OrganizationsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState<'All' | OrganizationType>('All')
  const [activeOrganization, setActiveOrganization] =
    useState<Organization | null>(null)

  const typeCounts = useMemo(() => {
    const counts: Record<'All' | OrganizationType, number> = {
      All: organizations.length,
      'Club / Organization': 0,
      'Department Association': 0,
    }
    for (const org of organizations) {
      counts[org.type] += 1
    }
    return counts
  }, [organizations])

  const filteredOrganizations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return organizations.filter((org) => {
      const matchesType = selectedType === 'All' || org.type === selectedType
      if (!matchesType) return false
      if (!query) return true
      return (
        org.name.toLowerCase().includes(query) ||
        (org.department?.toLowerCase().includes(query) ?? false)
      )
    })
  }, [organizations, searchQuery, selectedType])

  const resetFilters = () => {
    setSelectedType('All')
    setSearchQuery('')
  }

  return (
    <section
      id="organizations"
      className="scroll-mt-16 border-b border-[#F3F1E8]/15 bg-[#092C2B] py-20 text-[#F3F1E8] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C6FF3D]">
              05 // Campus Directory
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] text-[#F3F1E8] sm:text-5xl">
              Organizations{' '}
              <span className="font-serif italic font-normal text-[#C6FF3D]">
                &amp; Associations
              </span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F3F1E8]/75 sm:text-base">
              Every recognized student club, campus body, and department
              association in one unified directory.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start border border-[#F3F1E8]/20 bg-[#061F1E] px-3.5 py-2 font-mono text-xs text-[#F3F1E8] md:self-auto">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#C6FF3D]" />
            <span>
              Showing{' '}
              <strong className="text-[#C6FF3D]">
                {filteredOrganizations.length}
              </strong>{' '}
              / {organizations.length} organizations
            </span>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-y border-[#F3F1E8]/18 py-4 lg:flex-row lg:items-center">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Organization types"
          >
            {ORGANIZATION_TYPES.map((type) => {
              const isActive = selectedType === type
              return (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedType(type)}
                  className={`inline-flex cursor-pointer items-center gap-2 border px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-wider transition-colors duration-150 ${
                    isActive
                      ? 'border-[#C6FF3D] bg-[#C6FF3D] text-[#092C2B]'
                      : 'border-[#F3F1E8]/20 bg-[#061F1E] text-[#F3F1E8]/80 hover:border-[#F3F1E8]/50 hover:text-[#F3F1E8]'
                  }`}
                >
                  <span>{type}</span>
                  <span
                    className={`text-[10px] ${
                      isActive ? 'text-[#092C2B]/75' : 'text-[#F3F1E8]/50'
                    }`}
                  >
                    {typeCounts[type]}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C6FF3D]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search organization name..."
              aria-label="Search organizations by name"
              className="h-10 w-full border border-[#F3F1E8]/25 bg-[#061F1E] pl-9 pr-9 text-sm text-[#F3F1E8] placeholder:text-[#F3F1E8]/45 transition-colors focus:border-[#C6FF3D] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear organization search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-0.5 text-[#F3F1E8]/60 transition-colors hover:text-[#C6FF3D]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {filteredOrganizations.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredOrganizations.map((org, index) => (
              <OrganizationCard
                key={org.id}
                organization={org}
                index={index}
                onSelect={setActiveOrganization}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center justify-center border border-dashed border-[#F3F1E8]/25 bg-[#061F1E] px-6 py-16 text-center">
            <Search className="h-7 w-7 text-[#F3F1E8]/50" />
            <h3 className="mt-4 font-display text-xl font-bold text-[#F3F1E8]">
              No organizations found
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-[#F3F1E8]/70">
              No campus organizations matched{' '}
              {searchQuery ? `"${searchQuery}"` : 'your selected filter'}.
            </p>
            <Button
              variant="lime"
              size="sm"
              onClick={resetFilters}
              className="mt-5"
            >
              Reset Directory Filters
            </Button>
          </div>
        )}
      </div>

      <OrganizationDetailModal
        organization={activeOrganization}
        onClose={() => setActiveOrganization(null)}
      />
    </section>
  )
}
