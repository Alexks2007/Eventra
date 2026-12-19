import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Clock,
  ExternalLink,
  Info,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { Button, LinkButton } from '../components/ui/Button'
import { EventImage } from '../components/ui/EventImage'
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  SkeletonCardGrid,
} from '../components/ui/StateViews'
import { useAuth } from '../context/useAuth'
import {
  formatDateTime,
  formatEventDate,
  formatTime,
  getEventOrganisationInfo,
  getEventVenueName,
  getEventVenueSubline,
  getRegistrationAvailability,
  isEventCompleted,
  toCallableTelHref,
} from '../lib/formatters'
import {
  cancelRegistration,
  fetchEventById,
  fetchMyBookmarkIds,
  fetchMyRegistrations,
  registerForEvent,
  toggleBookmark,
} from '../services/events'
import { fetchTeams } from '../services/teams'
import type {
  EventRecord,
  RegistrationRecord,
  TeamRecord,
} from '../types/database'

export function EventDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { user, refreshNotifications } = useAuth()
  const navigate = useNavigate()

  const [event, setEvent] = useState<EventRecord | null>(null)
  const [myRegistration, setMyRegistration] =
    useState<RegistrationRecord | null>(null)
  const [myTeamsForEvent, setMyTeamsForEvent] = useState<TeamRecord[]>([])
  const [selectedTeamId, setSelectedTeamId] = useState('')
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const loadDetails = useCallback(async () => {
    if (!id) return
    setError('')
    try {
      const evt = await fetchEventById(id)
      setEvent(evt)

      if (evt && user) {
        try {
          const [regs, bIds, teams] = await Promise.all([
            fetchMyRegistrations(user.id),
            fetchMyBookmarkIds(user.id),
            evt.registration_type === 'team' ? fetchTeams(evt.id) : Promise.resolve([]),
          ])
          const activeReg =
            regs.find(
              (r) => r.event_id === evt.id && r.status === 'registered',
            ) ?? null
          setMyRegistration(activeReg)
          setIsBookmarked(bIds.includes(evt.id))

          const userTeams = teams.filter((t) =>
            (t.members ?? []).some((m) => m.student_id === user.id),
          )
          setMyTeamsForEvent(userTeams)
          if (userTeams[0]) setSelectedTeamId(userTeams[0].id)
        } catch {
          setMyRegistration(null)
          setIsBookmarked(false)
          setMyTeamsForEvent([])
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load event details.',
      )
    } finally {
      setLoading(false)
    }
  }, [id, user])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) void loadDetails()
    })
    return () => {
      active = false
    }
  }, [loadDetails])

  const handleRegister = async () => {
    if (!event) return
    if (!user) {
      navigate('/login', { state: { from: `/events/${event.id}` } })
      return
    }
    setActionLoading(true)
    setError('')
    setSuccessMsg('')
    try {
      await registerForEvent(
        event.id,
        event.registration_type === 'team' ? selectedTeamId || null : null,
        user.id,
      )
      setSuccessMsg('Registration confirmed! Check My Activities for details.')
      await Promise.all([loadDetails(), refreshNotifications()])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleCancelRegistration = async () => {
    if (!myRegistration) return
    setActionLoading(true)
    setError('')
    try {
      await cancelRegistration(myRegistration.id)
      setCancelOpen(false)
      setSuccessMsg('Your registration has been cancelled.')
      await loadDetails()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancellation failed.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleBookmark = async () => {
    if (!event) return
    if (!user) {
      navigate('/login')
      return
    }
    const next = await toggleBookmark(event.id, user.id, isBookmarked)
    setIsBookmarked(next)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F1E8] text-[#092C2B]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#092C2B] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore Events
        </Link>

        {loading ? (
          <div className="mt-6">
            <SkeletonCardGrid count={1} />
          </div>
        ) : !event ? (
          <div className="mt-6">
            <EmptyState
              title="Event not found"
              description="This event does not exist or is not currently available."
              action={
                <LinkButton to="/explore" variant="primary" size="md">
                  Browse Events
                </LinkButton>
              }
            />
          </div>
        ) : (
          <article className="mt-6 overflow-hidden rounded-2xl border border-[#092C2B]/12 bg-white shadow-sm">
            <div className="relative aspect-[16/7] w-full border-b border-[#092C2B]/10">
              <EventImage
                src={event.poster_url}
                alt={event.title}
                category={event.category}
                priority
              />
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <span className="rounded-md bg-[#092C2B] px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#F3F1E8]">
                  {event.category}
                </span>
                <span className="rounded-md bg-[#C6FF3D] px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#092C2B]">
                  {getRegistrationAvailability(event).label}
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  {(() => {
                    const orgInfo = getEventOrganisationInfo(event)
                    const label = `${orgInfo.name}${orgInfo.department ? ` (${orgInfo.department})` : ''}`
                    return orgInfo.slug ? (
                      <Link
                        to={`/organisations/${orgInfo.slug}`}
                        className="font-mono text-xs font-semibold uppercase tracking-wider text-[#315453] hover:text-[#092C2B] hover:underline"
                      >
                        {label}
                      </Link>
                    ) : (
                      <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#315453]">
                        {label}
                      </span>
                    )
                  })()}
                  <h1 className="mt-2 font-display text-2xl font-extrabold text-[#092C2B] sm:text-4xl">
                    {event.title}
                  </h1>
                </div>

                <Button variant="secondary" size="sm" onClick={handleBookmark}>
                  <Bookmark
                    className="h-4 w-4"
                    fill={isBookmarked ? 'currentColor' : 'none'}
                  />
                  {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                </Button>
              </div>

              {error && (
                <div className="mt-5">
                  <ErrorBanner message={error} />
                </div>
              )}

              {successMsg && (
                <div className="mt-5 rounded-xl border border-[#092C2B]/20 bg-[#C6FF3D]/35 px-4 py-3 text-sm font-semibold text-[#092C2B]">
                  {successMsg}
                </div>
              )}

              <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#315453] sm:text-base">
                {event.description}
              </p>

              {/* Event Metadata Grid */}
              <div className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-[#092C2B]/10 bg-[#F3F1E8]/60 p-5 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#315453]">
                      Date &amp; Time
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#092C2B]">
                      {formatEventDate(event.event_date)} •{' '}
                      {formatTime(event.start_time)} –{' '}
                      {formatTime(event.end_time)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#315453]">
                      Venue
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#092C2B]">
                      {getEventVenueName(event)}
                    </p>
                    {getEventVenueSubline(event) && (
                      <p className="text-xs text-[#315453]">
                        {getEventVenueSubline(event)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#315453]">
                      Registration Deadline
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#092C2B]">
                      {formatDateTime(event.registration_deadline)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#315453]">
                      Capacity &amp; Team Size
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#092C2B]">
                      {event.registration_count ?? 0} / {event.max_participants}{' '}
                      registered
                      {event.registration_type === 'team'
                        ? ` • ${event.min_team_size}–${event.max_team_size} members per team`
                        : ' • Individual entry'}
                    </p>
                  </div>
                </div>
              </div>

              {event.additional_instructions && (
                <div className="mt-6 rounded-xl border border-[#092C2B]/12 bg-[#092C2B]/10 p-4">
                  <div className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-[#092C2B]">
                    <Info className="h-4 w-4" />
                    Participant Instructions
                  </div>
                  <p className="mt-1.5 text-sm text-[#092C2B]/85">
                    {event.additional_instructions}
                  </p>
                </div>
              )}

              {/* Event Contact Section — Published ONLY after Faculty Approval */}
              {event.status === 'approved' || event.status === 'published' ? (
                (event.contact_person_name || event.contact_phone) && (
                  <section
                    aria-label="Event Contact"
                    className="mt-6 rounded-xl border border-[#092C2B]/15 bg-[#FAF9F4] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#315453]">
                        Event Contact
                      </p>
                      {event.is_demo_contact && (
                        <span className="border border-[#092C2B]/20 bg-[#F3F1E8] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#315453]">
                          Demo Contact
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-bold text-[#092C2B]">
                          {event.contact_person_name || 'Event Coordinator'}
                        </p>
                        <p className="mt-0.5 text-xs text-[#315453]">
                          Point of contact for event enquiries
                        </p>
                      </div>

                      {event.contact_phone &&
                        (() => {
                          const telHref = toCallableTelHref(
                            event.contact_phone,
                            event.is_demo_contact,
                          )
                          return telHref ? (
                            <a
                              href={telHref}
                              className="inline-flex items-center gap-2 border border-[#092C2B] bg-[#C6FF3D] px-4 py-2 font-mono text-xs font-bold text-[#092C2B] transition-colors hover:bg-[#D5FF6B]"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              {event.contact_phone}
                            </a>
                          ) : (
                            <span className="inline-flex items-center gap-2 border border-[#092C2B]/20 bg-white px-4 py-2 font-mono text-xs font-semibold text-[#092C2B]/80">
                              <Phone className="h-3.5 w-3.5 text-[#315453]" />
                              {event.contact_phone}
                            </span>
                          )
                        })()}
                    </div>
                  </section>
                )
              ) : (
                <div className="mt-6 rounded-xl border border-[#092C2B]/15 bg-[#F3F1E8] px-4 py-3 text-xs text-[#315453]">
                  Event contact details are withheld until Faculty approves this
                  event.
                </div>
              )}

              <div className="mt-8 flex flex-col justify-between gap-4 border-t border-[#092C2B]/12 pt-6 sm:flex-row sm:items-center">
                {isEventCompleted(event) ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-2 rounded-md border border-[#092C2B]/20 bg-[#F3F1E8] px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#315453]">
                      <ShieldCheck className="h-4 w-4 text-[#092C2B]" />
                      Completed Event • Registration Closed
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-3">
                      {myRegistration ? (
                        <>
                          <span className="inline-flex items-center gap-2 bg-[#C6FF3D] px-3.5 py-2 text-xs font-bold text-[#092C2B]">
                            <ShieldCheck className="h-4 w-4" />
                            Registered
                          </span>
                          <Button
                            variant="outline"
                            size="md"
                            onClick={() => setCancelOpen(true)}
                          >
                            Cancel Registration
                          </Button>
                        </>
                      ) : event.registration_method === 'external' &&
                        event.external_registration_url ? (
                        <a
                          href={event.external_registration_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-11 items-center gap-2 bg-[#092C2B] px-6 text-sm font-semibold text-[#C6FF3D] transition-colors hover:bg-[#0E3A38]"
                        >
                          Register via External Form
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      ) : (
                        <>
                          {event.registration_type === 'team' &&
                            myTeamsForEvent.length > 0 && (
                              <select
                                value={selectedTeamId}
                                onChange={(e) => setSelectedTeamId(e.target.value)}
                                aria-label="Select your team"
                                className="h-11 border border-[#092C2B]/20 bg-[#F3F1E8] px-3 text-sm font-medium text-[#092C2B]"
                              >
                                {myTeamsForEvent.map((t) => (
                                  <option key={t.id} value={t.id}>
                                    Team: {t.name}
                                  </option>
                                ))}
                              </select>
                            )}
                          <Button
                            variant="primary"
                            size="lg"
                            disabled={
                              actionLoading ||
                              !getRegistrationAvailability(event).canRegister
                            }
                            onClick={handleRegister}
                          >
                            {actionLoading
                              ? 'Registering...'
                              : user
                                ? 'Register for Event'
                                : 'Sign In to Register'}
                          </Button>
                        </>
                      )}
                    </div>

                    {(event.teamup_enabled || event.registration_type === 'team') && (
                      <LinkButton
                        to={`/teamup?eventId=${event.id}`}
                        variant="lime"
                        size="lg"
                      >
                        <Users className="h-4 w-4" />
                        Find Teammates (TeamUp)
                      </LinkButton>
                    )}
                  </>
                )}
              </div>
            </div>
          </article>
        )}
      </main>

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel Event Registration?"
        description="Your slot will be released and made available to other RSET students."
        confirmLabel="Cancel Registration"
        confirmVariant="danger"
        loading={actionLoading}
        onConfirm={handleCancelRegistration}
        onCancel={() => setCancelOpen(false)}
      />

      <Footer />
    </div>
  )
}
