import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Phone,
  Search,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EventCard } from '../components/events/EventCard'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { LinkButton } from '../components/ui/Button'
import { EmptyState, ErrorBanner, SkeletonCardGrid } from '../components/ui/StateViews'
import { toCallableTelHref } from '../lib/formatters'
import {
  fetchOrganisationDetail,
  fetchOrganisations,
} from '../services/organisations'
import type {
  EventRecord,
  OrganisationRecord,
  OrganisationType,
} from '../types/database'

const TYPE_FILTERS: ('All' | OrganisationType)[] = [
  'All',
  'Club / Organization',
  'Department Association',
]

export function OrganisationsPage() {
  const { slug } = useParams<{ slug?: string }>()
  const [organisations, setOrganisations] = useState<OrganisationRecord[]>([])
  const [selectedOrg, setSelectedOrg] = useState<OrganisationRecord | null>(null)
  const [upcomingEvents, setUpcomingEvents] = useState<EventRecord[]>([])

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState<'All' | OrganisationType>('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        if (slug) {
          const res = await fetchOrganisationDetail(slug)
          if (!active) return
          setSelectedOrg(res.organisation)
          setUpcomingEvents(res.upcomingEvents)
        } else {
          const res = await fetchOrganisations()
          if (!active) return
          setOrganisations(res.organisations)
          setSelectedOrg(null)
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load organisations.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [slug])

  const filteredOrgs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return organisations.filter((org) => {
      const matchesType = selectedType === 'All' || org.type === selectedType
      if (!matchesType) return false
      if (!q) return true
      return (
        org.name.toLowerCase().includes(q) ||
        (org.department?.toLowerCase().includes(q) ?? false)
      )
    })
  }, [organisations, searchQuery, selectedType])

  if (slug) {
    const faculty = selectedOrg?.members?.find((m) => m.member_role === 'faculty')
    const coordinators =
      selectedOrg?.members?.filter((m) => m.member_role === 'coordinator') ?? []

    return (
      <div className="flex min-h-screen flex-col bg-[#F3F1E8] text-[#092C2B]">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
          <Link
            to="/organisations"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#092C2B] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            All Organisations
          </Link>

          {loading ? (
            <div className="mt-6">
              <SkeletonCardGrid count={3} />
            </div>
          ) : error ? (
            <div className="mt-6">
              <ErrorBanner message={error} />
            </div>
          ) : !selectedOrg ? (
            <div className="mt-6">
              <EmptyState
                title="Organisation not found"
                description="This organisation record was not found."
                action={
                  <LinkButton to="/organisations" variant="primary" size="md">
                    Back to Directory
                  </LinkButton>
                }
              />
            </div>
          ) : (
            <div className="mt-6 space-y-8">
              <div className="rounded-2xl border border-[#092C2B]/12 bg-white p-6 shadow-xs sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#092C2B]/10 font-display text-xl font-extrabold text-[#092C2B]">
                      {selectedOrg.logo_url ? (
                        <img
                          src={selectedOrg.logo_url}
                          alt={selectedOrg.name}
                          className="h-full w-full rounded-xl object-cover"
                        />
                      ) : (
                        selectedOrg.name.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#092C2B]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#092C2B]">
                          {selectedOrg.type}
                        </span>
                        {selectedOrg.department && (
                          <span className="rounded-md bg-[#092C2B] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#C6FF3D]">
                            Dept: {selectedOrg.department}
                          </span>
                        )}
                      </div>
                      <h1 className="mt-2 font-display text-3xl font-extrabold text-[#092C2B]">
                        {selectedOrg.name}
                      </h1>
                    </div>
                  </div>
                </div>

                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#315453] sm:text-base">
                  {selectedOrg.description}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#092C2B]/10 bg-[#F3F1E8]/60 p-4">
                    <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#315453]">
                      <UserCheck className="h-4 w-4 text-[#092C2B]" />
                      Assigned Faculty
                    </div>
                    <p className="mt-2 text-sm font-bold text-[#092C2B]">
                      {faculty?.profile?.full_name || 'Not assigned yet'}
                    </p>
                    {faculty?.profile?.email && (
                      <p className="text-xs text-[#315453]">
                        {faculty.profile.email}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-[#092C2B]/10 bg-[#F3F1E8]/60 p-4">
                    <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#315453]">
                      <Users className="h-4 w-4 text-[#092C2B]" />
                      Assigned Student Coordinator(s)
                    </div>
                    {coordinators.length > 0 ? (
                      <ul className="mt-2.5 space-y-2.5">
                        {coordinators.map((c) => {
                          const telHref = toCallableTelHref(
                            c.contact_phone,
                            c.is_demo_phone,
                          )
                          return (
                            <li
                              key={c.id}
                              className="flex flex-wrap items-center justify-between gap-2 border-t border-[#092C2B]/10 pt-2 first:border-t-0 first:pt-0"
                            >
                              <div>
                                <p className="text-sm font-bold text-[#092C2B]">
                                  {c.profile?.full_name ?? 'Coordinator'}
                                </p>
                                {c.profile?.email && (
                                  <p className="font-mono text-[11px] text-[#315453]">
                                    {c.profile.email}
                                  </p>
                                )}
                              </div>
                              {c.contact_phone && (
                                <div className="flex items-center gap-1.5 font-mono text-xs text-[#092C2B]">
                                  <Phone className="h-3.5 w-3.5 text-[#315453]" />
                                  {telHref ? (
                                    <a
                                      href={telHref}
                                      className="font-medium underline decoration-[#092C2B]/35 underline-offset-2 hover:text-[#315453]"
                                    >
                                      {c.contact_phone}
                                    </a>
                                  ) : (
                                    <span>{c.contact_phone}</span>
                                  )}
                                  {c.is_demo_phone && (
                                    <span className="rounded border border-[#092C2B]/20 bg-white px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#315453]">
                                      Demo
                                    </span>
                                  )}
                                </div>
                              )}
                            </li>
                          )
                        })}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm font-semibold text-[#315453]">
                        Not assigned yet
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h2 className="font-display text-2xl font-extrabold text-[#092C2B]">
                  Upcoming Events by {selectedOrg.name}
                </h2>
                <div className="mt-4">
                  {upcomingEvents.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {upcomingEvents.map((ev, idx) => (
                        <EventCard key={ev.id} event={ev} index={idx} />
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="No upcoming published events"
                      description={`Approved upcoming events hosted by ${selectedOrg.name} will appear here.`}
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F1E8] text-[#092C2B]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#315453]">
              Unified Campus Directory
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-[#092C2B]">
              Organisations
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#315453]">
              All student clubs, campus bodies, and department associations in
              one unified directory.
            </p>
          </div>

          <span className="rounded-lg border border-[#092C2B]/12 bg-white px-3.5 py-2 font-mono text-xs font-semibold text-[#092C2B]">
            {filteredOrgs.length} / {organisations.length} organisations
          </span>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-[#092C2B]/12 bg-white p-4 shadow-xs lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            {TYPE_FILTERS.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  selectedType === type
                    ? 'bg-[#092C2B] text-[#C6FF3D]'
                    : 'bg-[#F3F1E8]/70 text-[#315453] hover:bg-[#092C2B]/10 hover:text-[#092C2B]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#315453]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search organisation or dept..."
              aria-label="Search organisations"
              className="h-10 w-full rounded-lg border border-[#092C2B]/15 bg-[#FAF9F4] pl-9 pr-9 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#315453]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-6">
            <ErrorBanner message={error} />
          </div>
        )}

        <div className="mt-8">
          {loading ? (
            <SkeletonCardGrid count={6} />
          ) : filteredOrgs.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredOrgs.map((org) => {
                const faculty = org.members?.find(
                  (m) => m.member_role === 'faculty',
                )
                const coordCount =
                  org.members?.filter((m) => m.member_role === 'coordinator')
                    .length ?? 0

                return (
                  <Link
                    key={org.id}
                    to={`/organisations/${org.slug}`}
                    className="group flex flex-col justify-between rounded-xl border border-[#092C2B]/12 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#092C2B]/30 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-[#092C2B]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                          {org.type}
                        </span>
                        {org.department && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#092C2B] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#C6FF3D]">
                            <Building2 className="h-3 w-3" />
                            {org.department}
                          </span>
                        )}
                      </div>

                      <h2 className="mt-4 font-display text-lg font-extrabold text-[#092C2B] group-hover:underline">
                        {org.name}
                      </h2>

                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#315453]">
                        {org.description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#092C2B]/10 pt-3 font-mono text-[11px] text-[#315453]">
                      <div className="min-w-0 space-y-0.5">
                        <p className="truncate">
                          {faculty?.profile?.full_name
                            ? `Faculty: ${faculty.profile.full_name}`
                            : 'Faculty: Unassigned'}
                        </p>
                        {coordCount > 0 && (
                          <p className="truncate text-[#092C2B]/80">
                            Coordinators:{' '}
                            {org.members
                              ?.filter((m) => m.member_role === 'coordinator')
                              .map((m) => m.profile?.full_name)
                              .filter(Boolean)
                              .join(', ')}
                          </p>
                        )}
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#092C2B] transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <EmptyState
              title="No matching organisations"
              description="Try clearing your search or selecting All types."
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
