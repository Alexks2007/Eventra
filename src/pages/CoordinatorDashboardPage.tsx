import {
  Calendar,
  Edit3,
  Eye,
  History,
  Lock,
  Plus,
  Send,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { EventComposerModal } from '../components/coordinator/EventComposerModal'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { Button, LinkButton } from '../components/ui/Button'
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  SkeletonCardGrid,
} from '../components/ui/StateViews'
import { useAuth } from '../context/useAuth'
import {
  EVENT_STATUS_LABELS,
  formatDateTime,
  formatEventDate,
  formatTime,
  getEventVenueName,
} from '../lib/formatters'
import { subscribeDemoStore } from '../services/demoStore'
import {
  fetchEventApprovals,
  fetchEventRegistrations,
  fetchOrganisationEvents,
  updateEvent,
} from '../services/events'
import { closeTeamRecruitment, fetchTeams } from '../services/teams'
import type {
  EventApprovalRecord,
  EventRecord,
  EventStatus,
  RegistrationRecord,
  TeamRecord,
} from '../types/database'

export type CoordinatorView =
  | 'dashboard'
  | 'create'
  | 'events'
  | 'registrations'
  | 'teamup'

export function CoordinatorDashboardPage({
  view = 'dashboard',
}: {
  view?: CoordinatorView
}) {
  const { user, profile, assignedOrganisation, notifications } = useAuth()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [events, setEvents] = useState<EventRecord[]>([])
  const [registrationsByEvent, setRegistrationsByEvent] = useState<
    Record<string, RegistrationRecord[]>
  >({})
  const [teams, setTeams] = useState<TeamRecord[]>([])
  const [statusFilter, setStatusFilter] = useState<'all' | EventStatus | 'completed'>('all')
  const [selectedRegEventId, setSelectedRegEventId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [composerOpen, setComposerOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<EventRecord | null>(null)

  const [participantsModalEvent, setParticipantsModalEvent] =
    useState<EventRecord | null>(null)
  const [historyEvent, setHistoryEvent] = useState<EventRecord | null>(null)
  const [approvalHistory, setApprovalHistory] = useState<EventApprovalRecord[]>(
    [],
  )
  const [cancelTarget, setCancelTarget] = useState<EventRecord | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const loadEvents = useCallback(async () => {
    if (!assignedOrganisation) {
      setLoading(false)
      return
    }
    setError('')
    try {
      const [evts, allTeams] = await Promise.all([
        fetchOrganisationEvents(assignedOrganisation.id),
        fetchTeams(),
      ])
      setEvents(evts)
      const orgEventIds = new Set(evts.map((e) => e.id))
      setTeams(allTeams.filter((t) => orgEventIds.has(t.event_id)))

      const regMap: Record<string, RegistrationRecord[]> = {}
      await Promise.all(
        evts.map(async (ev) => {
          regMap[ev.id] = await fetchEventRegistrations(ev.id)
        }),
      )
      setRegistrationsByEvent(regMap)
      if (evts[0]) {
        setSelectedRegEventId((prev) => prev || evts[0].id)
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load coordinator data.',
      )
    } finally {
      setLoading(false)
    }
  }, [assignedOrganisation])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) void loadEvents()
    })
    const unsub = subscribeDemoStore(() => {
      if (active) void loadEvents()
    })
    return () => {
      active = false
      unsub()
    }
  }, [loadEvents])

  const editIdParam = searchParams.get('edit')
  const inlineEditingEvent = editIdParam
    ? events.find((e) => e.id === editIdParam) ?? null
    : null

  const openHistory = async (event: EventRecord) => {
    setHistoryEvent(event)
    try {
      setApprovalHistory(await fetchEventApprovals(event.id))
    } catch {
      setApprovalHistory([])
    }
  }

  const handleSubmitDraft = async (ev: EventRecord) => {
    setError('')
    try {
      await updateEvent(ev.id, { status: 'pending_approval' })
      await loadEvents()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit event.')
    }
  }

  const handleCancelEvent = async () => {
    if (!cancelTarget) return
    setCancelling(true)
    try {
      await updateEvent(cancelTarget.id, { status: 'cancelled' })
      setCancelTarget(null)
      await loadEvents()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel event.')
    } finally {
      setCancelling(false)
    }
  }

  const today = new Date().toISOString().slice(0, 10)
  const draftCount = events.filter((e) => e.status === 'draft').length
  const pendingCount = events.filter((e) => e.status === 'pending_approval').length
  const approvedCount = events.filter(
    (e) => e.status === 'approved' || e.status === 'published',
  ).length
  const revisionOrRejectedCount = events.filter(
    (e) => e.status === 'changes_requested' || e.status === 'rejected',
  ).length
  const upcomingEvents = events.filter(
    (e) =>
      e.event_date >= today &&
      (e.status === 'published' || e.status === 'approved'),
  )

  const filteredManageEvents = events.filter((ev) => {
    if (statusFilter === 'all') return true
    if (statusFilter === 'completed') {
      return (
        ev.event_date < today &&
        (ev.status === 'published' || ev.status === 'approved')
      )
    }
    if (statusFilter === 'approved') {
      return ev.status === 'approved' || ev.status === 'published'
    }
    return ev.status === statusFilter
  })

  const renderEventRow = (ev: EventRecord) => {
    const regCount = (registrationsByEvent[ev.id] ?? []).length
    return (
      <div
        key={ev.id}
        className="flex flex-col justify-between gap-4 border border-[#092C2B]/20 bg-[#FAF9F4] p-5 lg:flex-row lg:items-center"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-[#092C2B] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#F3F1E8]">
              {ev.category}
            </span>
            <span
              className={`px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                ev.status === 'published' || ev.status === 'approved'
                  ? 'bg-[#C6FF3D] text-[#092C2B]'
                  : ev.status === 'rejected' || ev.status === 'cancelled'
                    ? 'bg-red-100 text-red-800'
                    : ev.status === 'changes_requested'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-[#092C2B]/12 text-[#092C2B]'
              }`}
            >
              {EVENT_STATUS_LABELS[ev.status]}
            </span>
            {ev.teamup_enabled && (
              <span className="border border-[#092C2B]/25 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#092C2B]">
                TeamUp Enabled
              </span>
            )}
          </div>

          <h2 className="mt-2 font-display text-lg font-extrabold text-[#092C2B]">
            {ev.title}
          </h2>

          <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-[#092C2B]/75">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {formatEventDate(ev.event_date)} • {formatTime(ev.start_time)}
            </span>
            <span>{getEventVenueName(ev)}</span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#092C2B]">
              <Users className="h-3.5 w-3.5" />
              {regCount} / {ev.max_participants} registered
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(ev.status === 'draft' || ev.status === 'changes_requested') && (
            <Button
              variant="lime"
              size="sm"
              onClick={() => handleSubmitDraft(ev)}
            >
              <Send className="h-3.5 w-3.5" />
              Submit for Approval
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setParticipantsModalEvent(ev)}
          >
            <Eye className="h-3.5 w-3.5" />
            Registrations
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => openHistory(ev)}
          >
            <History className="h-3.5 w-3.5" />
            Feedback
          </Button>
          <Button
            variant="teal"
            size="sm"
            onClick={() => {
              if (view === 'events') {
                navigate(`/coordinator/create?edit=${ev.id}`)
              } else {
                setEditingEvent(ev)
                setComposerOpen(true)
              }
            }}
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit
          </Button>
          {ev.status !== 'cancelled' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCancelTarget(ev)}
            >
              Cancel
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F1E8] text-[#092C2B]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {!assignedOrganisation ? (
          <EmptyState
            title="No Organisation Assigned"
            description="Your coordinator profile is not linked to an organisation yet."
          />
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#092C2B]/15 pb-6">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#092C2B]/65">
                  Coordinator Portal • {assignedOrganisation.name}
                  {assignedOrganisation.department
                    ? ` (${assignedOrganisation.department})`
                    : ''}
                </p>
                <h1 className="mt-1 font-display text-3xl font-extrabold text-[#092C2B]">
                  {view === 'create'
                    ? inlineEditingEvent
                      ? 'Edit Event Submission'
                      : 'Create New Event'
                    : view === 'events'
                      ? 'Manage Organisation Events'
                      : view === 'registrations'
                        ? 'Event Registrations'
                        : view === 'teamup'
                          ? 'TeamUp Management'
                          : 'Coordinator Dashboard'}
                </h1>
              </div>

              {view !== 'create' && (
                <LinkButton to="/coordinator/create" variant="lime" size="md">
                  <Plus className="h-4 w-4" />
                  Create Event
                </LinkButton>
              )}
            </div>

            {error && (
              <div className="mt-6">
                <ErrorBanner message={error} onRetry={loadEvents} />
              </div>
            )}

            {/* VIEW 1: CREATE / EDIT EVENT */}
            {view === 'create' && user && (
              <div className="mt-8">
                <EventComposerModal
                  key={inlineEditingEvent?.id ?? 'inline-new'}
                  open
                  inline
                  organisation={assignedOrganisation}
                  creatorId={user.id}
                  creatorName={profile?.full_name}
                  editingEvent={inlineEditingEvent}
                  onClose={() => navigate('/coordinator/events')}
                  onSaved={() => {
                    void loadEvents()
                    navigate('/coordinator/events')
                  }}
                />
              </div>
            )}

            {/* VIEW 2: DASHBOARD OVERVIEW */}
            {view === 'dashboard' && (
              <>
                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                  <div className="border border-[#092C2B]/20 bg-[#FAF9F4] p-5">
                    <p className="font-mono text-[10px] uppercase text-[#092C2B]/65">
                      Total Created
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold">
                      {events.length}
                    </p>
                  </div>
                  <div className="border border-[#092C2B]/20 bg-[#FAF9F4] p-5">
                    <p className="font-mono text-[10px] uppercase text-[#092C2B]/65">
                      Drafts
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold">
                      {draftCount}
                    </p>
                  </div>
                  <div className="border border-[#092C2B] bg-[#092C2B] p-5 text-[#F3F1E8]">
                    <p className="font-mono text-[10px] uppercase text-[#C6FF3D]">
                      Pending Faculty
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold">
                      {pendingCount}
                    </p>
                  </div>
                  <div className="border border-[#092C2B]/20 bg-[#C6FF3D]/35 p-5">
                    <p className="font-mono text-[10px] uppercase text-[#092C2B]">
                      Approved / Live
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold">
                      {approvedCount}
                    </p>
                  </div>
                  <div className="border border-[#092C2B]/20 bg-[#FAF9F4] p-5">
                    <p className="font-mono text-[10px] uppercase text-[#092C2B]/65">
                      Changes / Rejected
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold">
                      {revisionOrRejectedCount}
                    </p>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-8">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-xl font-extrabold">
                        Upcoming Approved Events ({upcomingEvents.length})
                      </h2>
                      <Link
                        to="/coordinator/events"
                        className="font-mono text-xs font-semibold underline"
                      >
                        Manage all events →
                      </Link>
                    </div>
                    {loading ? (
                      <SkeletonCardGrid count={2} />
                    ) : upcomingEvents.length > 0 ? (
                      upcomingEvents.map(renderEventRow)
                    ) : (
                      <EmptyState
                        title="No upcoming approved events"
                        description="Submit a draft event for faculty approval to publish it."
                      />
                    )}
                  </div>

                  <div className="border border-[#092C2B]/20 bg-[#FAF9F4] p-5 lg:col-span-4">
                    <h2 className="font-display text-lg font-extrabold">
                      Recent Activity
                    </h2>
                    <div className="mt-4 space-y-3">
                      {notifications.length > 0 ? (
                        notifications.slice(0, 5).map((n) => (
                          <div
                            key={n.id}
                            className="border-b border-[#092C2B]/10 pb-3 text-xs last:border-b-0"
                          >
                            <p className="font-bold text-[#092C2B]">
                              {n.title}
                            </p>
                            <p className="mt-0.5 text-[#092C2B]/75">{n.body}</p>
                            <p className="mt-1 font-mono text-[10px] text-[#092C2B]/50">
                              {formatDateTime(n.created_at)}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-[#092C2B]/65">
                          Submissions, faculty decisions, and registrations will
                          appear here.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* VIEW 3: MANAGE EVENTS */}
            {view === 'events' && (
              <div className="mt-8">
                <div className="flex flex-wrap gap-1.5 border-b border-[#092C2B]/15 pb-4">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'draft', label: 'Drafts' },
                      { id: 'pending_approval', label: 'Pending Approval' },
                      { id: 'approved', label: 'Approved' },
                      { id: 'changes_requested', label: 'Changes Requested' },
                      { id: 'rejected', label: 'Rejected' },
                      { id: 'completed', label: 'Completed' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStatusFilter(item.id)}
                      className={`cursor-pointer border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                        statusFilter === item.id
                          ? 'border-[#092C2B] bg-[#092C2B] text-[#C6FF3D]'
                          : 'border-[#092C2B]/20 bg-[#FAF9F4] text-[#092C2B]/75 hover:border-[#092C2B]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="mt-6 space-y-4">
                  {loading ? (
                    <SkeletonCardGrid count={3} />
                  ) : filteredManageEvents.length > 0 ? (
                    filteredManageEvents.map(renderEventRow)
                  ) : (
                    <EmptyState
                      title="No events in this status"
                      description="Select another status filter or create a new event."
                    />
                  )}
                </div>
              </div>
            )}

            {/* VIEW 4: REGISTRATIONS */}
            {view === 'registrations' && (
              <div className="mt-8 space-y-6">
                <div className="max-w-md">
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                    Select Event
                  </label>
                  <select
                    value={selectedRegEventId}
                    onChange={(e) => setSelectedRegEventId(e.target.value)}
                    className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-[#FAF9F4] px-3 text-sm font-semibold text-[#092C2B]"
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title} ({(registrationsByEvent[ev.id] ?? []).length}{' '}
                        registered)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="border border-[#092C2B]/20 bg-[#FAF9F4]">
                  {(registrationsByEvent[selectedRegEventId] ?? []).length > 0 ? (
                    <div className="divide-y divide-[#092C2B]/12">
                      {(registrationsByEvent[selectedRegEventId] ?? []).map(
                        (reg) => (
                          <div
                            key={reg.id}
                            className="flex flex-wrap items-center justify-between gap-4 p-4"
                          >
                            <div>
                              <p className="font-display text-sm font-bold text-[#092C2B]">
                                {reg.student?.full_name || 'Student'}
                              </p>
                              <p className="font-mono text-xs text-[#092C2B]/70">
                                {reg.student?.email}
                              </p>
                            </div>
                            <div className="flex items-center gap-3 font-mono text-xs">
                              <span>
                                {reg.student?.department || '—'}{' '}
                                {reg.student?.semester || ''}
                              </span>
                              <span className="bg-[#C6FF3D] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#092C2B]">
                                {reg.status}
                              </span>
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  ) : (
                    <div className="p-10 text-center text-sm text-[#092C2B]/70">
                      No active student registrations for this event yet.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* VIEW 5: TEAMUP MANAGEMENT */}
            {view === 'teamup' && (
              <div className="mt-8">
                {teams.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {teams.map((team) => (
                      <div
                        key={team.id}
                        className="border border-[#092C2B] bg-[#092C2B] p-6 text-[#F3F1E8]"
                      >
                        <div className="flex items-center justify-between border-b border-[#F3F1E8]/15 pb-3">
                          <span className="font-mono text-[10px] font-semibold uppercase text-[#C6FF3D]">
                            {team.event?.title}
                          </span>
                          <span className="bg-[#C6FF3D] px-2 py-0.5 font-mono text-[10px] font-bold text-[#092C2B]">
                            {(team.members ?? []).length}/{team.max_members}{' '}
                            members
                          </span>
                        </div>
                        <h2 className="mt-3 font-display text-xl font-bold">
                          {team.name}
                        </h2>
                        <p className="mt-1 text-xs text-[#F3F1E8]/75">
                          Leader: {team.leader?.full_name || 'Student'}
                        </p>
                        <div className="mt-4 flex items-center justify-between border-t border-[#F3F1E8]/15 pt-4">
                          <span className="font-mono text-xs">
                            Status: {team.is_open ? 'Recruiting' : 'Closed'}
                          </span>
                          {team.is_open && (
                            <Button
                              variant="lime"
                              size="sm"
                              onClick={async () => {
                                await closeTeamRecruitment(team.id)
                                await loadEvents()
                              }}
                            >
                              <Lock className="h-3.5 w-3.5" />
                              Close Recruitment
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="No TeamUp squads yet"
                    description="Students can create and join squads once your organisation publishes a TeamUp-enabled event."
                  />
                )}
              </div>
            )}
          </>
        )}
      </main>

      {assignedOrganisation && user && composerOpen && (
        <EventComposerModal
          key={editingEvent?.id ?? 'modal-new'}
          open={composerOpen}
          organisation={assignedOrganisation}
          creatorId={user.id}
          creatorName={profile?.full_name}
          editingEvent={editingEvent}
          onClose={() => setComposerOpen(false)}
          onSaved={loadEvents}
        />
      )}

      {participantsModalEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C2B]/70 p-4 backdrop-blur-xs"
          onClick={() => setParticipantsModalEvent(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl border-2 border-[#092C2B] bg-[#F3F1E8] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#092C2B]/15 pb-3">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#092C2B]">
                  Registered Participants
                </h3>
                <p className="text-xs text-[#092C2B]/70">
                  {participantsModalEvent.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setParticipantsModalEvent(null)}
                className="cursor-pointer p-1 text-[#092C2B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 max-h-80 divide-y divide-[#092C2B]/12 overflow-y-auto">
              {(registrationsByEvent[participantsModalEvent.id] ?? []).length >
              0 ? (
                (registrationsByEvent[participantsModalEvent.id] ?? []).map(
                  (reg) => (
                    <div
                      key={reg.id}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-[#092C2B]">
                          {reg.student?.full_name || 'Student'}
                        </p>
                        <p className="text-xs text-[#092C2B]/70">
                          {reg.student?.email}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-[#092C2B]/75">
                        {reg.student?.department || ''}{' '}
                        {reg.student?.semester || ''}
                      </span>
                    </div>
                  ),
                )
              ) : (
                <p className="py-8 text-center text-sm text-[#092C2B]/70">
                  No active registrations for this event yet.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {historyEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C2B]/70 p-4 backdrop-blur-xs"
          onClick={() => setHistoryEvent(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg border-2 border-[#092C2B] bg-[#F3F1E8] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#092C2B]/15 pb-3">
              <h3 className="font-display text-lg font-extrabold text-[#092C2B]">
                Faculty Feedback — {historyEvent.title}
              </h3>
              <button
                type="button"
                onClick={() => setHistoryEvent(null)}
                className="cursor-pointer p-1 text-[#092C2B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {approvalHistory.length > 0 ? (
                approvalHistory.map((item) => (
                  <div
                    key={item.id}
                    className="border border-[#092C2B]/15 bg-[#FAF9F4] p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold uppercase text-[#092C2B]">
                        {item.decision.replace('_', ' ')}
                      </span>
                      <span className="font-mono text-[10px] text-[#092C2B]/65">
                        {formatDateTime(item.created_at)}
                      </span>
                    </div>
                    {item.feedback && (
                      <p className="mt-1.5 text-sm text-[#092C2B]/80">
                        {item.feedback}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="py-6 text-center text-sm text-[#092C2B]/70">
                  No faculty review actions recorded yet.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title={`Cancel ${cancelTarget?.title ?? 'Event'}?`}
        description="This marks the event as cancelled and removes it from active registration."
        confirmLabel="Confirm Cancellation"
        confirmVariant="danger"
        loading={cancelling}
        onConfirm={handleCancelEvent}
        onCancel={() => setCancelTarget(null)}
      />

      <Footer />
    </div>
  )
}
