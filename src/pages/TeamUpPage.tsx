import {
  Check,
  Lock,
  LogOut as LeaveIcon,
  Plus,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { Button } from '../components/ui/Button'
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  SkeletonCardGrid,
} from '../components/ui/StateViews'
import { useAuth } from '../context/useAuth'
import { isEventCompleted } from '../lib/formatters'
import { subscribeDemoStore } from '../services/demoStore'
import { fetchPublishedEvents } from '../services/events'
import {
  closeTeamRecruitment,
  createTeam,
  fetchTeams,
  leaveTeam,
  requestToJoinTeam,
  respondToJoinRequest,
} from '../services/teams'
import type { EventRecord, TeamRecord } from '../types/database'

export function TeamUpPage() {
  const { user, isConfigured, isDemoMode, isJudgeDemo, refreshNotifications } =
    useAuth()
  const canUseTeamUp = isConfigured || isDemoMode || isJudgeDemo
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [teams, setTeams] = useState<TeamRecord[]>([])
  const [teamEvents, setTeamEvents] = useState<EventRecord[]>([])
  const [selectedEventId, setSelectedEventId] = useState(
    searchParams.get('eventId') ?? 'All',
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalError, setModalError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Create Team Modal state
  const [createOpen, setCreateOpen] = useState(false)
  const [newTeamEventId, setNewTeamEventId] = useState('')
  const [newTeamName, setNewTeamName] = useState('')
  const [newMaxMembers, setNewMaxMembers] = useState(4)
  const [newSkillsInput, setNewSkillsInput] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [creating, setCreating] = useState(false)

  // Join Request Modal state
  const [joinTargetTeam, setJoinTargetTeam] = useState<TeamRecord | null>(null)
  const [joinMessage, setJoinMessage] = useState('')
  const [joinSkillsInput, setJoinSkillsInput] = useState('')
  const [requesting, setRequesting] = useState(false)

  // Confirm Dialog state
  const [confirmAction, setConfirmAction] = useState<{
    type: 'leave' | 'close'
    team: TeamRecord
  } | null>(null)
  const [confirmLoading, setConfirmLoading] = useState(false)

  const loadData = useCallback(async () => {
    setError('')
    try {
      const [allTeams, publishedEvents] = await Promise.all([
        fetchTeams(),
        fetchPublishedEvents(),
      ])
      setTeams(allTeams)
      const teamBased = publishedEvents.filter(
        (e) =>
          (e.teamup_enabled || e.registration_type === 'team') &&
          e.status !== 'cancelled' &&
          !isEventCompleted(e),
      )
      setTeamEvents(teamBased)
      const firstOpenEvent =
        teamBased.find(
          (ev) =>
            !allTeams.some(
              (t) =>
                t.event_id === ev.id &&
                (t.members ?? []).some((m) => m.student_id === user?.id),
            ),
        ) ?? teamBased[0]
      if (firstOpenEvent) {
        setNewTeamEventId((prev) => prev || firstOpenEvent.id)
        setNewMaxMembers((prev) => prev || firstOpenEvent.max_team_size)
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load TeamUp squads.',
      )
    } finally {
      setLoading(false)
    }
  }, [user?.id])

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
  }, [loadData, user?.id])

  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return teams.filter((team) => {
      if (selectedEventId !== 'All' && team.event_id !== selectedEventId) {
        return false
      }
      if (!q) return true
      return (
        team.name.toLowerCase().includes(q) ||
        team.description.toLowerCase().includes(q) ||
        (team.event?.title.toLowerCase().includes(q) ?? false) ||
        team.preferred_skills.some((s) => s.toLowerCase().includes(q))
      )
    })
  }, [teams, selectedEventId, searchQuery])

  const handleOpenCreateModal = () => {
    if (!user) {
      navigate('/login', { state: { from: '/teamup' } })
      return
    }
    setModalError('')
    setError('')
    setCreateOpen(true)
  }

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setModalError('')
    setSuccessMsg('')
    if (!newTeamEventId || !newTeamName.trim()) {
      setModalError('Select a team-based event and enter a team name.')
      return
    }
    setCreating(true)
    try {
      const skills = newSkillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      const created = await createTeam({
        eventId: newTeamEventId,
        name: newTeamName,
        leaderId: user.id,
        maxMembers: newMaxMembers,
        preferredSkills: skills,
        description: newDescription,
      })
      setCreateOpen(false)
      setNewTeamName('')
      setNewSkillsInput('')
      setNewDescription('')
      setSuccessMsg(
        `Squad "${created.name}" created! Other students can now send join requests.`,
      )
      await loadData()
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : 'Could not create team.',
      )
    } finally {
      setCreating(false)
    }
  }

  const handleSendJoinRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !joinTargetTeam) return
    setRequesting(true)
    setModalError('')
    setSuccessMsg('')
    try {
      const skills = joinSkillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      await requestToJoinTeam({
        teamId: joinTargetTeam.id,
        studentId: user.id,
        message: joinMessage,
        skills,
      })
      const targetName = joinTargetTeam.name
      setJoinTargetTeam(null)
      setJoinMessage('')
      setJoinSkillsInput('')
      setSuccessMsg(
        `Join request sent to "${targetName}". Waiting for leader review.`,
      )
      await Promise.all([loadData(), refreshNotifications()])
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : 'Could not send join request.',
      )
    } finally {
      setRequesting(false)
    }
  }

  const handleRespondRequest = async (
    requestId: string,
    decision: 'accepted' | 'rejected',
  ) => {
    setError('')
    setSuccessMsg('')
    try {
      await respondToJoinRequest(requestId, decision)
      setSuccessMsg(
        decision === 'accepted'
          ? 'Join request accepted — teammate added to squad.'
          : 'Join request declined.',
      )
      await Promise.all([loadData(), refreshNotifications()])
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to process request.',
      )
    }
  }

  const handleConfirmAction = async () => {
    if (!confirmAction || !user) return
    setConfirmLoading(true)
    setError('')
    setSuccessMsg('')
    try {
      if (confirmAction.type === 'leave') {
        await leaveTeam(confirmAction.team.id, user.id)
        setSuccessMsg(`You left "${confirmAction.team.name}".`)
      } else {
        await closeTeamRecruitment(confirmAction.team.id)
        setSuccessMsg(`Recruitment closed for "${confirmAction.team.name}".`)
      }
      setConfirmAction(null)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.')
    } finally {
      setConfirmLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F1E8] text-[#092C2B]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#C6FF3D] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#092C2B]">
              Signature Feature
            </span>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-[#092C2B]">
              TeamUp — Find Your Competition Squad
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#315453]">
              Browse open teams for RSET hackathons and team competitions, send
              join requests with your skills, or create a new squad.
            </p>
          </div>

          <Button variant="primary" size="md" onClick={handleOpenCreateModal}>
            <Plus className="h-4 w-4 text-[#C6FF3D]" />
            Create Team
          </Button>
        </div>

        {/* Filters */}
        <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-[#092C2B]/12 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-3">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#315453]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search teams, skills (e.g., React, ML), or events..."
              aria-label="Search teams"
              className="h-10 w-full rounded-lg border border-[#092C2B]/15 bg-[#FAF9F4] pl-9 pr-9 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear team search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#315453]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            aria-label="Filter teams by event"
            className="h-10 rounded-lg border border-[#092C2B]/15 bg-[#FAF9F4] px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
          >
            <option value="All">All Team Events</option>
            {teamEvents.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="mt-6">
            <ErrorBanner message={error} onRetry={loadData} />
          </div>
        )}

        {successMsg && (
          <div className="mt-6 rounded-xl border border-[#092C2B]/25 bg-[#C6FF3D]/35 px-4 py-3 text-sm font-semibold text-[#092C2B]">
            {successMsg}
          </div>
        )}

        <div className="mt-8">
          {loading ? (
            <SkeletonCardGrid count={3} />
          ) : filteredTeams.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {filteredTeams.map((team) => {
                const members = team.members ?? []
                const slotsLeft = Math.max(0, team.max_members - members.length)
                const isLeader = user?.id === team.leader_id
                const isMember = members.some((m) => m.student_id === user?.id)
                const existingRequest = (team.join_requests ?? []).find(
                  (r) => r.student_id === user?.id,
                )
                const pendingRequests = (team.join_requests ?? []).filter(
                  (r) => r.status === 'pending',
                )

                return (
                  <div
                    key={team.id}
                    className="flex flex-col justify-between rounded-xl border border-[#092C2B]/12 bg-white p-6 shadow-xs"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {team.event ? (
                          <Link
                            to={`/events/${team.event.id}`}
                            className="rounded-md bg-[#092C2B]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#092C2B] hover:underline"
                          >
                            {team.event.title}
                          </Link>
                        ) : (
                          <span />
                        )}

                        <span
                          className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold ${
                            team.is_open && slotsLeft > 0
                              ? 'bg-[#C6FF3D] text-[#092C2B]'
                              : 'bg-[#F3F1E8] text-[#315453]'
                          }`}
                        >
                          {slotsLeft === 0
                            ? 'Team Full'
                            : team.is_open
                              ? `${slotsLeft} slot(s) open`
                              : 'Recruitment Closed'}
                        </span>
                      </div>

                      <h2 className="mt-3 font-display text-xl font-extrabold text-[#092C2B]">
                        {team.name}
                      </h2>

                      <p className="mt-1.5 text-sm leading-relaxed text-[#315453]">
                        {team.description || 'Looking for motivated teammates.'}
                      </p>

                      {team.preferred_skills.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {team.preferred_skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-md border border-[#092C2B]/12 bg-[#F3F1E8]/70 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#092C2B]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Members List */}
                      <div className="mt-5 rounded-xl border border-[#092C2B]/10 bg-[#FAF9F4] p-3.5">
                        <p className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-wider text-[#315453]">
                          <span className="inline-flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5" />
                            Members ({members.length}/{team.max_members})
                          </span>
                          <span>
                            Leader: {team.leader?.full_name || 'Student'}
                          </span>
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {members.map((m) => (
                            <span
                              key={m.id}
                              className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-[#092C2B] ring-1 ring-[#092C2B]/10"
                            >
                              {m.student?.full_name || 'Member'}
                              {m.member_role === 'leader' ? ' (Leader)' : ''}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Incoming Join Requests (Leader Only) */}
                      {isLeader && pendingRequests.length > 0 && (
                        <div className="mt-4 rounded-xl border border-[#092C2B]/15 bg-[#092C2B]/10 p-4">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                            Pending Join Requests ({pendingRequests.length})
                          </p>
                          <div className="mt-2.5 space-y-2.5">
                            {pendingRequests.map((req) => (
                              <div
                                key={req.id}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white p-3"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#092C2B]">
                                    {req.student?.full_name || 'Student'}
                                  </p>
                                  {req.message && (
                                    <p className="text-xs text-[#315453]">
                                      {req.message}
                                    </p>
                                  )}
                                  {req.skills.length > 0 && (
                                    <p className="mt-1 font-mono text-[10px] text-[#315453]">
                                      Skills: {req.skills.join(', ')}
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <Button
                                    variant="lime"
                                    size="sm"
                                    onClick={() =>
                                      handleRespondRequest(req.id, 'accepted')
                                    }
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    Accept
                                  </Button>
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() =>
                                      handleRespondRequest(req.id, 'rejected')
                                    }
                                  >
                                    Reject
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#092C2B]/10 pt-4">
                      {isLeader ? (
                        team.is_open && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setConfirmAction({ type: 'close', team })
                            }
                          >
                            <Lock className="h-3.5 w-3.5" />
                            Close Recruitment
                          </Button>
                        )
                      ) : isMember ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setConfirmAction({ type: 'leave', team })
                          }
                        >
                          <LeaveIcon className="h-3.5 w-3.5" />
                          Leave Team
                        </Button>
                      ) : existingRequest ? (
                        <span
                          className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold capitalize ${
                            existingRequest.status === 'pending'
                              ? 'bg-[#C6FF3D]/45 text-[#092C2B]'
                              : 'bg-[#F3F1E8] text-[#092C2B]'
                          }`}
                        >
                          Request {existingRequest.status}
                        </span>
                      ) : team.is_open && slotsLeft > 0 ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            if (!user) {
                              navigate('/login', { state: { from: '/teamup' } })
                              return
                            }
                            setModalError('')
                            setJoinTargetTeam(team)
                          }}
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          Request to Join
                        </Button>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <EmptyState
              title={
                !canUseTeamUp
                  ? 'Connect Supabase to use TeamUp'
                  : teams.length > 0
                    ? 'No matching squads found'
                    : 'No teams found'
              }
              description={
                !canUseTeamUp
                  ? 'Configure Supabase in .env.local to browse squads, create teams, and manage join requests.'
                  : teams.length > 0
                    ? 'Try clearing your search or event filter, or start a new squad for your event.'
                    : 'Be the first to create a squad for an upcoming team-based competition.'
              }
              action={
                !canUseTeamUp ? undefined : teams.length > 0 ? (
                  <div className="flex flex-wrap justify-center gap-2.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSearchQuery('')
                        setSelectedEventId('All')
                      }}
                    >
                      Clear Filters
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleOpenCreateModal}
                    >
                      Create Team
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleOpenCreateModal}
                  >
                    Create First Team
                  </Button>
                )
              }
            />
          )}
        </div>
      </main>

      {/* Create Team Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C2B]/60 p-4 backdrop-blur-xs"
          onClick={() => setCreateOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#092C2B]/15 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold text-[#092C2B]">
                Create a TeamUp Squad
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[#315453] hover:bg-[#F3F1E8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTeam} className="mt-5 space-y-4">
              {modalError && <ErrorBanner message={modalError} />}
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                  Team Event *
                </label>
                <select
                  value={newTeamEventId}
                  onChange={(e) => {
                    const id = e.target.value
                    setNewTeamEventId(id)
                    const ev = teamEvents.find((item) => item.id === id)
                    if (ev) setNewMaxMembers(ev.max_team_size)
                  }}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#092C2B]/20 bg-[#FAF9F4] px-3 text-sm text-[#092C2B]"
                >
                  {teamEvents.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} ({ev.min_team_size}–{ev.max_team_size} members)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                    Team Name *
                  </label>
                  <input
                    type="text"
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    placeholder="e.g., Team VoidLoop"
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#092C2B]/20 bg-[#FAF9F4] px-3 text-sm text-[#092C2B]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                    Team Size *
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={12}
                    value={newMaxMembers}
                    onChange={(e) => setNewMaxMembers(Number(e.target.value))}
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#092C2B]/20 bg-[#FAF9F4] px-3 text-sm text-[#092C2B]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                  Preferred Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={newSkillsInput}
                  onChange={(e) => setNewSkillsInput(e.target.value)}
                  placeholder="e.g., UI/UX Design, React, FastAPI"
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#092C2B]/20 bg-[#FAF9F4] px-3 text-sm text-[#092C2B]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                  Project Pitch / Notes
                </label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="What are you building and who are you looking for?"
                  className="mt-1.5 w-full rounded-lg border border-[#092C2B]/20 bg-[#FAF9F4] p-3 text-sm text-[#092C2B]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={creating || teamEvents.length === 0}
                >
                  {creating ? 'Creating...' : 'Create Squad'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Join Request Modal */}
      {joinTargetTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C2B]/60 p-4 backdrop-blur-xs"
          onClick={() => setJoinTargetTeam(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#092C2B]/15 bg-white p-6 shadow-xl"
          >
            <h2 className="font-display text-lg font-extrabold text-[#092C2B]">
              Request to Join {joinTargetTeam.name}
            </h2>
            <form onSubmit={handleSendJoinRequest} className="mt-4 space-y-4">
              {modalError && <ErrorBanner message={modalError} />}
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                  Your Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={joinSkillsInput}
                  onChange={(e) => setJoinSkillsInput(e.target.value)}
                  placeholder="e.g., TypeScript, Figma"
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#092C2B]/20 bg-[#FAF9F4] px-3 text-sm text-[#092C2B]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                  Message to Leader
                </label>
                <textarea
                  rows={3}
                  value={joinMessage}
                  onChange={(e) => setJoinMessage(e.target.value)}
                  placeholder="Share how you can contribute to the team..."
                  className="mt-1.5 w-full rounded-lg border border-[#092C2B]/20 bg-[#FAF9F4] p-3 text-sm text-[#092C2B]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setJoinTargetTeam(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={requesting}
                >
                  {requesting ? 'Sending...' : 'Send Request'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction?.type === 'leave'
            ? `Leave ${confirmAction.team.name}?`
            : `Close recruitment for ${confirmAction?.team.name}?`
        }
        description={
          confirmAction?.type === 'leave'
            ? 'You will be removed from this squad and can join another team for this event.'
            : 'Students will no longer be able to submit new join requests to this squad.'
        }
        confirmLabel={
          confirmAction?.type === 'leave' ? 'Leave Team' : 'Close Recruitment'
        }
        confirmVariant="danger"
        loading={confirmLoading}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />

      <Footer />
    </div>
  )
}
