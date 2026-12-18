import { Calendar, MapPin, Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { EventCard } from '../components/events/EventCard'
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
import { formatDateTime, formatEventDate, formatTime, getEventVenueName } from '../lib/formatters'
import { subscribeDemoStore } from '../services/demoStore'
import {
  cancelRegistration,
  fetchMyBookmarkIds,
  fetchMyRegistrations,
  fetchPublishedEvents,
  toggleBookmark,
} from '../services/events'
import { fetchTeams } from '../services/teams'
import type { EventRecord, RegistrationRecord, TeamRecord } from '../types/database'

type ActivityTab = 'registered' | 'saved' | 'teams' | 'requests' | 'history'

export function MyEventsPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState<ActivityTab>('registered')
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([])
  const [bookmarkedEvents, setBookmarkedEvents] = useState<EventRecord[]>([])
  const [teams, setTeams] = useState<TeamRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelTarget, setCancelTarget] = useState<RegistrationRecord | null>(
    null,
  )
  const [cancelling, setCancelling] = useState(false)

  const loadData = useCallback(async () => {
    if (!user) return
    setError('')
    try {
      const [regs, bIds, allEvents, allTeams] = await Promise.all([
        fetchMyRegistrations(user.id),
        fetchMyBookmarkIds(user.id),
        fetchPublishedEvents(),
        fetchTeams(),
      ])
      setRegistrations(regs)
      setBookmarkedEvents(allEvents.filter((e) => bIds.includes(e.id)))
      setTeams(allTeams)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load your activities.',
      )
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) void loadData()
    })
    const unsub = subscribeDemoStore(() => {
      if (active) void loadData()
    })
    return () => {
      active = false
      unsub()
    }
  }, [loadData])

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return
    setCancelling(true)
    try {
      await cancelRegistration(cancelTarget.id)
      setCancelTarget(null)
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not cancel registration.',
      )
    } finally {
      setCancelling(false)
    }
  }

  const activeRegs = registrations.filter(
    (r) => r.event && r.status === 'registered',
  )
  const myTeams = teams.filter((t) =>
    (t.members ?? []).some((m) => m.student_id === user?.id),
  )
  const mySentRequests = teams.flatMap((t) =>
    (t.join_requests ?? [])
      .filter((r) => r.student_id === user?.id)
      .map((r) => ({ ...r, teamName: t.name, eventTitle: t.event?.title })),
  )

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F1E8] text-[#092C2B]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]/65">
              Student Portal
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-[#092C2B]">
              My Activities
            </h1>
          </div>

          <div className="flex flex-wrap gap-1 border border-[#092C2B]/20 bg-[#FAF9F4] p-1">
            {(
              [
                { id: 'registered', label: `Registered (${activeRegs.length})` },
                { id: 'saved', label: `Saved (${bookmarkedEvents.length})` },
                { id: 'teams', label: `Teams (${myTeams.length})` },
                { id: 'requests', label: `Join Requests (${mySentRequests.length})` },
                { id: 'history', label: `History (${registrations.length})` },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`cursor-pointer px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                  tab === item.id
                    ? 'bg-[#092C2B] text-[#C6FF3D]'
                    : 'text-[#092C2B]/75 hover:text-[#092C2B]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-6">
            <ErrorBanner message={error} onRetry={loadData} />
          </div>
        )}

        <div className="mt-8">
          {loading ? (
            <SkeletonCardGrid count={3} />
          ) : tab === 'saved' ? (
            bookmarkedEvents.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {bookmarkedEvents.map((ev, idx) => (
                  <EventCard
                    key={ev.id}
                    event={ev}
                    index={idx}
                    isBookmarked
                    onToggleBookmark={async (eventId) => {
                      if (!user) return
                      await toggleBookmark(eventId, user.id, true)
                      await loadData()
                    }}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No saved events"
                description="Bookmark events while exploring to revisit them quickly."
                action={
                  <LinkButton to="/explore" variant="teal" size="sm">
                    Explore Events
                  </LinkButton>
                }
              />
            )
          ) : tab === 'teams' ? (
            myTeams.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {myTeams.map((team) => (
                  <div
                    key={team.id}
                    className="border border-[#092C2B]/20 bg-[#FAF9F4] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="bg-[#092C2B] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#C6FF3D]">
                        {team.event?.title ?? 'Team Event'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold">
                        <Users className="h-3.5 w-3.5" />
                        {(team.members ?? []).length}/{team.max_members}
                      </span>
                    </div>
                    <h2 className="mt-3 font-display text-lg font-extrabold text-[#092C2B]">
                      {team.name}
                    </h2>
                    <p className="mt-1 text-sm text-[#092C2B]/75">
                      {team.description}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#092C2B]/12 pt-3">
                      <span className="font-mono text-xs font-semibold">
                        Role:{' '}
                        {team.leader_id === user?.id ? 'Team Leader' : 'Member'}
                      </span>
                      <Link
                        to="/teamup"
                        className="font-mono text-xs font-semibold underline"
                      >
                        Manage in TeamUp →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No team memberships yet"
                description="Create a squad or join an open team for any TeamUp-enabled event."
                action={
                  <LinkButton to="/teamup" variant="teal" size="sm">
                    Open TeamUp
                  </LinkButton>
                }
              />
            )
          ) : tab === 'requests' ? (
            mySentRequests.length > 0 ? (
              <div className="space-y-3">
                {mySentRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-3 border border-[#092C2B]/20 bg-[#FAF9F4] p-4"
                  >
                    <div>
                      <p className="font-display text-base font-bold text-[#092C2B]">
                        {req.teamName}
                      </p>
                      <p className="font-mono text-xs text-[#092C2B]/70">
                        {req.eventTitle} • {formatDateTime(req.created_at)}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 font-mono text-[10px] font-bold uppercase ${
                        req.status === 'accepted'
                          ? 'bg-[#C6FF3D] text-[#092C2B]'
                          : req.status === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-[#092C2B] text-[#F3F1E8]'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No join requests sent"
                description="Browse open squads on TeamUp and send a join request with your skills."
                action={
                  <LinkButton to="/teamup" variant="teal" size="sm">
                    Browse Squads
                  </LinkButton>
                }
              />
            )
          ) : (tab === 'registered' ? activeRegs : registrations).length > 0 ? (
            <div className="space-y-4">
              {(tab === 'registered' ? activeRegs : registrations).map((reg) => {
                const ev = reg.event
                if (!ev) return null
                return (
                  <div
                    key={reg.id}
                    className="flex flex-col justify-between gap-4 border border-[#092C2B]/20 bg-[#FAF9F4] p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="bg-[#092C2B] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#F3F1E8]">
                          {ev.category}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            reg.status === 'registered'
                              ? 'bg-[#C6FF3D] text-[#092C2B]'
                              : 'bg-[#092C2B]/15 text-[#092C2B]'
                          }`}
                        >
                          {reg.status}
                        </span>
                      </div>

                      <Link
                        to={`/events/${ev.id}`}
                        className="mt-2 block font-display text-lg font-extrabold text-[#092C2B] hover:underline"
                      >
                        {ev.title}
                      </Link>

                      <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#092C2B]/75">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatEventDate(ev.event_date)} •{' '}
                          {formatTime(ev.start_time)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" />
                          {getEventVenueName(ev)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <LinkButton
                        to={`/events/${ev.id}`}
                        variant="secondary"
                        size="sm"
                      >
                        View Event
                      </LinkButton>
                      {reg.status === 'registered' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCancelTarget(reg)}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <EmptyState
              title="No registrations yet"
              description="Register for upcoming campus events from Discover Events."
              action={
                <LinkButton to="/explore" variant="teal" size="sm">
                  Explore Events
                </LinkButton>
              }
            />
          )}
        </div>
      </main>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Registration?"
        description={`Cancel your registration for ${cancelTarget?.event?.title ?? 'this event'}?`}
        confirmLabel="Cancel Registration"
        confirmVariant="danger"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />

      <Footer />
    </div>
  )
}
