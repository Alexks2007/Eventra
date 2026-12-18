import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Edit3,
  Inbox,
  Lock,
  LockOpen,
  LogOut as LeaveIcon,
  Plus,
  Search,
  Send,
  Sparkles,
  UserMinus,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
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
  formatEventDate,
  getEventOrganisationInfo,
  isEventCompleted,
} from '../lib/formatters'
import { subscribeDemoStore } from '../services/demoStore'
import { fetchPublishedEvents } from '../services/events'
import {
  closeTeamRecruitment,
  createTeam,
  fetchTeams,
  leaveTeam,
  removeTeamMember,
  requestToJoinTeam,
  respondToJoinRequest,
  updateTeam,
} from '../services/teams'
import type {
  EventRecord,
  TeamJoinRequestRecord,
  TeamJoinRequestStatus,
  TeamRecord,
} from '../types/database'

type TeamUpTab = 'find' | 'my-teams' | 'create' | 'requests'
type RequestStatusFilter = 'all' | TeamJoinRequestStatus

const SUGGESTED_SKILLS = [
  'React',
  'TypeScript',
  'Python',
  'UI/UX Design',
  'Machine Learning',
  'FastAPI',
  'Embedded C',
  'Cybersecurity',
  'Figma',
  'CAD Modeling',
]

function parseTabParam(value: string | null): TeamUpTab {
  if (
    value === 'find' ||
    value === 'my-teams' ||
    value === 'create' ||
    value === 'requests'
  ) {
    return value
  }
  return 'find'
}

function getRequestStatusBadge(status: TeamJoinRequestStatus) {
  switch (status) {
    case 'accepted':
      return {
        label: 'Accepted',
        classes: 'bg-[#092C2B] text-[#C6FF3D] border border-[#092C2B]',
        Icon: CheckCircle2,
      }
    case 'rejected':
      return {
        label: 'Rejected',
        classes: 'bg-red-50 text-red-900 border border-red-200',
        Icon: XCircle,
      }
    default:
      return {
        label: 'Pending',
        classes: 'bg-[#C6FF3D]/60 text-[#092C2B] border border-[#092C2B]/20',
        Icon: Clock,
      }
  }
}

export function TeamUpPage() {
  const {
    user,
    profile,
    isConfigured,
    isDemoMode,
    isJudgeDemo,
    refreshNotifications,
  } = useAuth()
  const canUseTeamUp = isConfigured || isDemoMode || isJudgeDemo
  const isStudent = profile?.role === 'student'
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const activeTab: TeamUpTab = parseTabParam(searchParams.get('tab'))
  const [teams, setTeams] = useState<TeamRecord[]>([])
  const [teamEvents, setTeamEvents] = useState<EventRecord[]>([])
  const [selectedEventId, setSelectedEventId] = useState(
    searchParams.get('eventId') ?? 'All',
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [openSlotsOnly, setOpenSlotsOnly] = useState(true)
  const [requestStatusFilter, setRequestStatusFilter] =
    useState<RequestStatusFilter>('all')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalError, setModalError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Create Team Form state
  const [newTeamEventId, setNewTeamEventId] = useState('')
  const [newTeamName, setNewTeamName] = useState('')
  const [newMaxMembers, setNewMaxMembers] = useState(4)
  const [newSkillsInput, setNewSkillsInput] = useState('')
  const [newSkillTags, setNewSkillTags] = useState<string[]>([])
  const [newDescription, setNewDescription] = useState('')
  const [newLookingForTeammates, setNewLookingForTeammates] = useState(true)
  const [creating, setCreating] = useState(false)

  // Squad Detail Modal state
  const [detailTeamId, setDetailTeamId] = useState<string | null>(null)
  const [prevUserId, setPrevUserId] = useState<string | undefined>(user?.id)

  // Edit Team Modal state (Leader only)
  const [editingTeam, setEditingTeam] = useState<TeamRecord | null>(null)
  const [editTeamName, setEditTeamName] = useState('')
  const [editMaxMembers, setEditMaxMembers] = useState(4)
  const [editSkillsInput, setEditSkillsInput] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editIsOpen, setEditIsOpen] = useState(true)
  const [savingEdit, setSavingEdit] = useState(false)

  // Join Request Modal state
  const [joinTargetTeam, setJoinTargetTeam] = useState<TeamRecord | null>(null)
  const [joinMessage, setJoinMessage] = useState('')
  const [joinSkillsInput, setJoinSkillsInput] = useState('')
  const [requesting, setRequesting] = useState(false)

  // Confirm Dialog state
  const [confirmAction, setConfirmAction] = useState<
    | { type: 'leave'; team: TeamRecord }
    | { type: 'close'; team: TeamRecord }
    | {
        type: 'remove-member'
        team: TeamRecord
        memberId: string
        memberName: string
      }
    | null
  >(null)
  const [confirmLoading, setConfirmLoading] = useState(false)

  if (prevUserId !== user?.id) {
    setPrevUserId(user?.id)
    setSuccessMsg('')
    setError('')
    setModalError('')
    setDetailTeamId(null)
    setJoinTargetTeam(null)
    setEditingTeam(null)
  }

  const switchTab = (tab: TeamUpTab) => {
    setError('')
    const next = new URLSearchParams(searchParams)
    if (tab === 'find') {
      next.delete('tab')
    } else {
      next.set('tab', tab)
    }
    setSearchParams(next, { replace: true })
  }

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

      const urlEventId = searchParams.get('eventId')
      const preferredEvent =
        (urlEventId ? teamBased.find((e) => e.id === urlEventId) : undefined) ??
        teamBased.find(
          (ev) =>
            !allTeams.some(
              (t) =>
                t.event_id === ev.id &&
                (t.members ?? []).some((m) => m.student_id === user?.id),
            ),
        ) ??
        teamBased[0]

      if (preferredEvent) {
        setNewTeamEventId((prev) => prev || preferredEvent.id)
        setNewMaxMembers((prev) => {
          if (prev >= Math.max(2, preferredEvent.min_team_size)) return prev
          return Math.max(2, preferredEvent.max_team_size || 4)
        })
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load TeamUp squads.',
      )
    } finally {
      setLoading(false)
    }
  }, [searchParams, user?.id])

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

  const detailTeam = useMemo(
    () => teams.find((t) => t.id === detailTeamId) ?? null,
    [teams, detailTeamId],
  )

  // Map event metadata (including organisation name) for rich display
  const eventById = useMemo(() => {
    const map = new Map<string, EventRecord>()
    for (const ev of teamEvents) {
      map.set(ev.id, ev)
    }
    return map
  }, [teamEvents])

  // Events the student is already in a team for (prevents duplicate team membership per event)
  const studentJoinedEventIds = useMemo(() => {
    if (!user) return new Set<string>()
    const set = new Set<string>()
    for (const team of teams) {
      if ((team.members ?? []).some((m) => m.student_id === user.id)) {
        set.add(team.event_id)
      }
    }
    return set
  }, [teams, user])

  // 1. Find Teams filtered list
  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return teams.filter((team) => {
      if (selectedEventId !== 'All' && team.event_id !== selectedEventId) {
        return false
      }
      const memberCount = (team.members ?? []).length
      const slotsLeft = Math.max(0, team.max_members - memberCount)
      if (openSlotsOnly && (!team.is_open || slotsLeft === 0)) {
        return false
      }
      if (!q) return true
      const fullEvent = eventById.get(team.event_id)
      return (
        team.name.toLowerCase().includes(q) ||
        team.description.toLowerCase().includes(q) ||
        (team.event?.title.toLowerCase().includes(q) ?? false) ||
        (fullEvent?.organisation?.name.toLowerCase().includes(q) ?? false) ||
        (team.leader?.full_name.toLowerCase().includes(q) ?? false) ||
        team.preferred_skills.some((s) => s.toLowerCase().includes(q))
      )
    })
  }, [teams, selectedEventId, openSlotsOnly, searchQuery, eventById])

  // 2. My Teams (created or joined, leaders shown first)
  const myTeams = useMemo(() => {
    if (!user) return []
    return teams
      .filter(
        (t) =>
          t.leader_id === user.id ||
          (t.members ?? []).some((m) => m.student_id === user.id),
      )
      .sort((a, b) => {
        const aLead = a.leader_id === user.id ? 0 : 1
        const bLead = b.leader_id === user.id ? 0 : 1
        return aLead - bLead
      })
  }, [teams, user])

  const ledTeamsCount = useMemo(
    () => myTeams.filter((t) => t.leader_id === user?.id).length,
    [myTeams, user?.id],
  )

  // 4. Requests: incoming (teams student leads) + outgoing (requests student sent)
  const incomingRequests = useMemo(() => {
    if (!user) return []
    const items: Array<{ team: TeamRecord; request: TeamJoinRequestRecord }> = []
    for (const team of teams) {
      if (team.leader_id !== user.id) continue
      for (const req of team.join_requests ?? []) {
        items.push({ team, request: req })
      }
    }
    return items.sort((a, b) => {
      if (a.request.status === 'pending' && b.request.status !== 'pending')
        return -1
      if (a.request.status !== 'pending' && b.request.status === 'pending')
        return 1
      return b.request.created_at.localeCompare(a.request.created_at)
    })
  }, [teams, user])

  const outgoingRequests = useMemo(() => {
    if (!user) return []
    const items: Array<{ team: TeamRecord; request: TeamJoinRequestRecord }> = []
    for (const team of teams) {
      for (const req of team.join_requests ?? []) {
        if (req.student_id === user.id) {
          items.push({ team, request: req })
        }
      }
    }
    return items.sort((a, b) =>
      b.request.created_at.localeCompare(a.request.created_at),
    )
  }, [teams, user])

  const pendingIncomingCount = useMemo(
    () =>
      incomingRequests.filter((item) => item.request.status === 'pending')
        .length,
    [incomingRequests],
  )

  const filteredIncoming = useMemo(
    () =>
      requestStatusFilter === 'all'
        ? incomingRequests
        : incomingRequests.filter(
            (item) => item.request.status === requestStatusFilter,
          ),
    [incomingRequests, requestStatusFilter],
  )

  const filteredOutgoing = useMemo(
    () =>
      requestStatusFilter === 'all'
        ? outgoingRequests
        : outgoingRequests.filter(
            (item) => item.request.status === requestStatusFilter,
          ),
    [outgoingRequests, requestStatusFilter],
  )

  // Selected event bounds for Create Team form
  const selectedCreateEvent = useMemo(
    () => teamEvents.find((ev) => ev.id === newTeamEventId) ?? null,
    [teamEvents, newTeamEventId],
  )
  const createMinSize = Math.max(2, selectedCreateEvent?.min_team_size ?? 2)
  const createMaxSize = Math.max(
    createMinSize,
    selectedCreateEvent?.max_team_size ?? 10,
  )
  const clampedCreateSize = Math.min(
    createMaxSize,
    Math.max(createMinSize, newMaxMembers),
  )
  const availableSlotsForNewTeam = Math.max(1, clampedCreateSize - 1)

  const handleOpenCreateTab = () => {
    if (!user) {
      navigate('/login', { state: { from: '/teamup?tab=create' } })
      return
    }
    switchTab('create')
  }

  const handleAddSkillTag = (raw: string) => {
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (parts.length === 0) return
    setNewSkillTags((prev) => {
      const existingLower = new Set(prev.map((p) => p.toLowerCase()))
      const next = [...prev]
      for (const part of parts) {
        if (!existingLower.has(part.toLowerCase())) {
          existingLower.add(part.toLowerCase())
          next.push(part)
        }
      }
      return next
    })
  }

  const handleToggleSuggestedSkill = (skill: string) => {
    setNewSkillTags((prev) =>
      prev.some((s) => s.toLowerCase() === skill.toLowerCase())
        ? prev.filter((s) => s.toLowerCase() !== skill.toLowerCase())
        : [...prev, skill],
    )
  }

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      navigate('/login', { state: { from: '/teamup?tab=create' } })
      return
    }
    setError('')
    setSuccessMsg('')
    if (!newTeamEventId || !newTeamName.trim()) {
      setError('Select an eligible event and enter a team name.')
      return
    }
    setCreating(true)
    try {
      const typedSkills = newSkillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      const mergedSkills = [...newSkillTags]
      const seen = new Set(mergedSkills.map((s) => s.toLowerCase()))
      for (const s of typedSkills) {
        if (!seen.has(s.toLowerCase())) {
          seen.add(s.toLowerCase())
          mergedSkills.push(s)
        }
      }

      const created = await createTeam({
        eventId: newTeamEventId,
        name: newTeamName,
        leaderId: user.id,
        maxMembers: clampedCreateSize,
        preferredSkills: mergedSkills,
        description: newDescription,
        isOpen: newLookingForTeammates,
      })

      setNewTeamName('')
      setNewSkillsInput('')
      setNewSkillTags([])
      setNewDescription('')
      setNewLookingForTeammates(true)
      setSuccessMsg(
        created.is_open
          ? `Squad "${created.name}" created for ${created.event?.title ?? 'your event'} and is now live in My Teams and Find Teams.`
          : `Squad "${created.name}" created under My Teams with Looking for Teammates disabled.`,
      )
      await loadData()
      switchTab('my-teams')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create team.')
    } finally {
      setCreating(false)
    }
  }

  const openEditTeamModal = (team: TeamRecord) => {
    setModalError('')
    setEditingTeam(team)
    setEditTeamName(team.name)
    setEditMaxMembers(team.max_members)
    setEditSkillsInput(team.preferred_skills.join(', '))
    setEditDescription(team.description)
    setEditIsOpen(team.is_open)
  }

  const handleSaveTeamEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !editingTeam) return
    setModalError('')
    setSuccessMsg('')
    if (!editTeamName.trim()) {
      setModalError('Team name cannot be empty.')
      return
    }
    setSavingEdit(true)
    try {
      const skills = editSkillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      const updated = await updateTeam({
        teamId: editingTeam.id,
        leaderId: user.id,
        name: editTeamName,
        description: editDescription,
        preferredSkills: skills,
        maxMembers: editMaxMembers,
        isOpen: editIsOpen,
      })
      setEditingTeam(null)
      setSuccessMsg(`Updated details for "${updated.name}".`)
      await loadData()
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : 'Could not update squad.',
      )
    } finally {
      setSavingEdit(false)
    }
  }

  const handleToggleRecruitment = async (team: TeamRecord) => {
    if (!user) return
    if (team.is_open) {
      setConfirmAction({ type: 'close', team })
      return
    }
    setError('')
    setSuccessMsg('')
    try {
      await updateTeam({
        teamId: team.id,
        leaderId: user.id,
        name: team.name,
        description: team.description,
        preferredSkills: team.preferred_skills,
        maxMembers: team.max_members,
        isOpen: true,
      })
      setSuccessMsg(`Recruitment reopened for "${team.name}".`)
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not reopen recruitment.',
      )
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
        `Join request sent to "${targetName}". Track its status anytime in Requests.`,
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
          ? 'Join request accepted — teammate added to your squad.'
          : 'Join request rejected.',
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
      } else if (confirmAction.type === 'close') {
        await closeTeamRecruitment(confirmAction.team.id)
        setSuccessMsg(`Recruitment closed for "${confirmAction.team.name}".`)
      } else {
        await removeTeamMember(
          confirmAction.team.id,
          user.id,
          confirmAction.memberId,
        )
        setSuccessMsg(
          `Removed ${confirmAction.memberName} from "${confirmAction.team.name}".`,
        )
      }
      setConfirmAction(null)
      await Promise.all([loadData(), refreshNotifications()])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.')
    } finally {
      setConfirmLoading(false)
    }
  }

  const renderAuthOrRoleGate = (contextLabel: string) => {
    if (!user) {
      return (
        <EmptyState
          title={`Sign in to access ${contextLabel}`}
          description="Sign in with your RSET student account or enter Competition Demo Mode to create squads, manage teammates, and review join requests."
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <LinkButton to="/login" variant="lime" size="sm">
                Sign In
              </LinkButton>
              <LinkButton to="/demo" variant="outline-dark" size="sm">
                Explore Demo
              </LinkButton>
            </div>
          }
        />
      )
    }
    if (!isStudent) {
      return (
        <EmptyState
          title="Student-only squad actions"
          description={`You are currently signed in as ${profile?.role ?? 'staff'}. Team creation, membership, and join requests belong to student accounts.`}
          action={
            profile?.role === 'coordinator' ? (
              <LinkButton to="/coordinator/teamup" variant="teal" size="sm">
                Open Coordinator TeamUp View
              </LinkButton>
            ) : (
              <Button
                variant="outline-dark"
                size="sm"
                onClick={() => switchTab('find')}
              >
                Browse Public Squads
              </Button>
            )
          }
        />
      )
    }
    return null
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F1E8] text-[#092C2B]">
      <Navbar />

      {/* Top Masthead + Prominent Create CTA + 4 Section Navigation */}
      <section className="border-b-2 border-[#092C2B] bg-[#092C2B] text-[#F3F1E8]">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-[#C6FF3D] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#092C2B]">
                <Sparkles className="h-3 w-3" />
                Signature Feature • TeamUp
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#F3F1E8] sm:text-4xl">
                Build &amp; Manage Your Competition Squad
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#F3F1E8]/80 sm:text-base">
                Discover open teams across RSET hackathons and competitions,
                launch a new squad with the skills you need, and handle incoming
                or sent join requests in one workspace.
              </p>
            </div>

            <Button
              variant="lime"
              size="lg"
              onClick={handleOpenCreateTab}
              className="shrink-0 shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Create Team
            </Button>
          </div>

          {/* 4 Distinguishable Section Tabs */}
          <div
            role="tablist"
            aria-label="TeamUp sections"
            className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4"
          >
            {[
              {
                id: 'find' as const,
                label: 'Find Teams',
                sub: `${teams.filter((t) => t.is_open && (t.members?.length ?? 0) < t.max_members).length} open of ${teams.length}`,
                Icon: Search,
                badge: null as number | null,
              },
              {
                id: 'my-teams' as const,
                label: 'My Teams',
                sub: user
                  ? `${myTeams.length} squad${myTeams.length === 1 ? '' : 's'} (${ledTeamsCount} leading)`
                  : 'Sign in to view',
                Icon: Users,
                badge: myTeams.length > 0 ? myTeams.length : null,
              },
              {
                id: 'create' as const,
                label: 'Create Team',
                sub: `${teamEvents.length} eligible events`,
                Icon: Plus,
                badge: null as number | null,
              },
              {
                id: 'requests' as const,
                label: 'Requests',
                sub: user
                  ? `${incomingRequests.length} incoming • ${outgoingRequests.length} sent`
                  : 'Incoming & sent',
                Icon: Inbox,
                badge: pendingIncomingCount > 0 ? pendingIncomingCount : null,
              },
            ].map((tab) => {
              const active = activeTab === tab.id
              const Icon = tab.Icon
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchTab(tab.id)}
                  className={`flex cursor-pointer items-start justify-between gap-3 border p-4 text-left transition-all ${
                    active
                      ? 'border-[#C6FF3D] bg-[#C6FF3D] text-[#092C2B]'
                      : 'border-[#F3F1E8]/18 bg-[#061F1E] text-[#F3F1E8] hover:border-[#C6FF3D]/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-[#092C2B]' : 'text-[#C6FF3D]'
                        }`}
                      />
                      <span className="font-display text-sm font-extrabold sm:text-base">
                        {tab.label}
                      </span>
                    </div>
                    <p
                      className={`mt-1 truncate font-mono text-[10px] uppercase tracking-wider ${
                        active ? 'text-[#092C2B]/80' : 'text-[#F3F1E8]/65'
                      }`}
                    >
                      {tab.sub}
                    </p>
                  </div>

                  {tab.badge !== null && (
                    <span
                      className={`inline-flex h-6 min-w-6 shrink-0 items-center justify-center px-1.5 font-mono text-[11px] font-bold ${
                        active
                          ? 'bg-[#092C2B] text-[#C6FF3D]'
                          : 'bg-[#C6FF3D] text-[#092C2B]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6">
            <ErrorBanner message={error} onRetry={loadData} />
          </div>
        )}

        {successMsg && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-[#092C2B]/25 bg-[#C6FF3D]/40 px-4 py-3 text-sm font-semibold text-[#092C2B]">
            <span>{successMsg}</span>
            <button
              type="button"
              onClick={() => setSuccessMsg('')}
              aria-label="Dismiss notification"
              className="cursor-pointer p-1 text-[#092C2B]/70 hover:text-[#092C2B]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {loading ? (
          <SkeletonCardGrid count={3} />
        ) : (
          <>
            {/* ============================================================
                TAB 1: FIND TEAMS
               ============================================================ */}
            {activeTab === 'find' && (
              <section aria-label="Find Teams">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold text-[#092C2B]">
                      Find Teams
                    </h2>
                    <p className="mt-0.5 text-sm text-[#315453]">
                      Browse active squads, inspect required skills and
                      teammates, and request an open slot.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenSlotsOnly((prev) => !prev)}
                    className={`cursor-pointer border px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                      openSlotsOnly
                        ? 'border-[#092C2B] bg-[#092C2B] text-[#C6FF3D]'
                        : 'border-[#092C2B]/20 bg-white text-[#092C2B] hover:border-[#092C2B]'
                    }`}
                  >
                    {openSlotsOnly
                      ? 'Recruiting Open Only'
                      : 'Showing All (Incl. Closed)'}
                  </button>
                </div>

                {/* Search & Event Filter */}
                <div className="mt-5 grid grid-cols-1 gap-3 border border-[#092C2B]/15 bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="relative lg:col-span-2">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#315453]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by team name, required skills (React, Python), or event..."
                      aria-label="Search teams"
                      className="h-10 w-full border border-[#092C2B]/15 bg-[#FAF9F4] pl-9 pr-9 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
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
                    className="h-10 border border-[#092C2B]/15 bg-[#FAF9F4] px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
                  >
                    <option value="All">All Team Events</option>
                    {teamEvents.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-6">
                  {filteredTeams.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                      {filteredTeams.map((team) => {
                        const members = team.members ?? []
                        const slotsLeft = Math.max(
                          0,
                          team.max_members - members.length,
                        )
                        const isLeader = user?.id === team.leader_id
                        const isMember = members.some(
                          (m) => m.student_id === user?.id,
                        )
                        const alreadyInSameEvent =
                          !isMember && studentJoinedEventIds.has(team.event_id)
                        const existingRequest = (team.join_requests ?? []).find(
                          (r) => r.student_id === user?.id,
                        )
                        const fullEvent = eventById.get(team.event_id)

                        return (
                          <article
                            key={team.id}
                            className="flex flex-col justify-between border border-[#092C2B]/15 bg-white p-6"
                          >
                            <div>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  {team.event && (
                                    <Link
                                      to={`/events/${team.event.id}`}
                                      className="bg-[#092C2B]/8 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#092C2B] hover:underline"
                                    >
                                      {team.event.title}
                                    </Link>
                                  )}
                                  {fullEvent && (
                                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#315453]">
                                      {getEventOrganisationInfo(fullEvent).name}
                                    </span>
                                  )}
                                </div>

                                <span
                                  className={`px-2.5 py-1 font-mono text-[11px] font-bold ${
                                    team.is_open && slotsLeft > 0
                                      ? 'bg-[#C6FF3D] text-[#092C2B]'
                                      : 'bg-[#F3F1E8] text-[#315453]'
                                  }`}
                                >
                                  {slotsLeft === 0
                                    ? 'Team Full'
                                    : team.is_open
                                      ? `${slotsLeft} slot${slotsLeft === 1 ? '' : 's'} open`
                                      : 'Recruitment Closed'}
                                </span>
                              </div>

                              <h3 className="mt-3 font-display text-xl font-extrabold text-[#092C2B]">
                                <button
                                  type="button"
                                  onClick={() => setDetailTeamId(team.id)}
                                  className="cursor-pointer text-left hover:underline"
                                >
                                  {team.name}
                                </button>
                              </h3>

                              <p className="mt-1.5 text-sm leading-relaxed text-[#315453]">
                                {team.description ||
                                  'Looking for motivated teammates to collaborate.'}
                              </p>

                              {team.preferred_skills.length > 0 && (
                                <div className="mt-4 flex flex-wrap gap-1.5">
                                  {team.preferred_skills.map((skill) => (
                                    <span
                                      key={skill}
                                      className="border border-[#092C2B]/15 bg-[#F3F1E8] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#092C2B]"
                                    >
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              )}

                              {/* Leader & Members Summary */}
                              <div className="mt-5 border border-[#092C2B]/10 bg-[#FAF9F4] p-3.5">
                                <p className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#315453]">
                                  <span className="inline-flex items-center gap-1.5">
                                    <Users className="h-3.5 w-3.5" />
                                    Capacity {members.length}/{team.max_members}
                                  </span>
                                  <span>
                                    Leader:{' '}
                                    {team.leader?.full_name || 'Student'}
                                  </span>
                                </p>
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                  {members.map((m) => (
                                    <span
                                      key={m.id}
                                      className="bg-white px-2.5 py-1 text-xs font-medium text-[#092C2B] ring-1 ring-[#092C2B]/10"
                                    >
                                      {m.student?.full_name || 'Member'}
                                      {m.member_role === 'leader'
                                        ? ' (Leader)'
                                        : ''}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#092C2B]/10 pt-4">
                              {team.event?.event_date && (
                                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#315453]">
                                  <Calendar className="h-3.5 w-3.5" />
                                  {formatEventDate(team.event.event_date)}
                                </span>
                              )}

                              <div className="flex flex-wrap items-center gap-2">
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => setDetailTeamId(team.id)}
                                >
                                  View Details
                                </Button>
                                {isLeader ? (
                                  <>
                                    <span className="inline-flex items-center gap-1 bg-[#092C2B] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#C6FF3D]">
                                      <Crown className="h-3 w-3" />
                                      Your Squad
                                    </span>
                                    <Button
                                      variant="outline-dark"
                                      size="sm"
                                      onClick={() => switchTab('my-teams')}
                                    >
                                      Manage Team
                                    </Button>
                                  </>
                                ) : isMember ? (
                                  <>
                                    <span className="bg-[#092C2B]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#092C2B]">
                                      Joined
                                    </span>
                                    <Button
                                      variant="outline-dark"
                                      size="sm"
                                      onClick={() => switchTab('my-teams')}
                                    >
                                      View in My Teams
                                    </Button>
                                  </>
                                ) : existingRequest ? (
                                  <>
                                    {(() => {
                                      const badge = getRequestStatusBadge(
                                        existingRequest.status,
                                      )
                                      const StatusIcon = badge.Icon
                                      return (
                                        <span
                                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[11px] font-semibold ${badge.classes}`}
                                        >
                                          <StatusIcon className="h-3 w-3" />
                                          Request {badge.label}
                                        </span>
                                      )
                                    })()}
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => switchTab('requests')}
                                    >
                                      View Request
                                    </Button>
                                  </>
                                ) : alreadyInSameEvent ? (
                                  <span className="font-mono text-[11px] font-medium text-[#315453]">
                                    Already in a squad for this event
                                  </span>
                                ) : team.is_open && slotsLeft > 0 ? (
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() => {
                                      if (!user) {
                                        navigate('/login', {
                                          state: { from: '/teamup' },
                                        })
                                        return
                                      }
                                      if (!isStudent) {
                                        setError(
                                          'Only student accounts can send TeamUp join requests.',
                                        )
                                        return
                                      }
                                      setModalError('')
                                      setJoinTargetTeam(team)
                                    }}
                                  >
                                    <UserPlus className="h-3.5 w-3.5" />
                                    Request to Join
                                  </Button>
                                ) : (
                                  <span className="font-mono text-[11px] text-[#315453]">
                                    Not accepting requests
                                  </span>
                                )}
                              </div>
                            </div>
                          </article>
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
                            : 'No teams created yet'
                      }
                      description={
                        !canUseTeamUp
                          ? 'Configure Supabase in .env.local to browse squads, create teams, and manage join requests.'
                          : teams.length > 0
                            ? 'Clear filters to view all squads, or launch a new team for your event.'
                            : 'Be the first to start a squad for an upcoming team-based competition.'
                      }
                      action={
                        !canUseTeamUp ? undefined : (
                          <div className="flex flex-wrap justify-center gap-2.5">
                            {(searchQuery ||
                              selectedEventId !== 'All' ||
                              openSlotsOnly) && (
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => {
                                  setSearchQuery('')
                                  setSelectedEventId('All')
                                  setOpenSlotsOnly(false)
                                }}
                              >
                                Clear Filters
                              </Button>
                            )}
                            <Button
                              variant="lime"
                              size="sm"
                              onClick={handleOpenCreateTab}
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Create Team
                            </Button>
                          </div>
                        )
                      }
                    />
                  )}
                </div>
              </section>
            )}

            {/* ============================================================
                TAB 2: MY TEAMS
               ============================================================ */}
            {activeTab === 'my-teams' && (
              <section aria-label="My Teams">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold text-[#092C2B]">
                      My Teams
                    </h2>
                    <p className="mt-0.5 text-sm text-[#315453]">
                      Manage squads you lead, update skills and capacity, or
                      view teams you joined as a member.
                    </p>
                  </div>

                  {isStudent && (
                    <Button
                      variant="lime"
                      size="sm"
                      onClick={handleOpenCreateTab}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Create New Team
                    </Button>
                  )}
                </div>

                <div className="mt-6">
                  {renderAuthOrRoleGate('My Teams') ??
                    (myTeams.length > 0 ? (
                      <div className="space-y-6">
                        {myTeams.map((team) => {
                          const members = team.members ?? []
                          const slotsLeft = Math.max(
                            0,
                            team.max_members - members.length,
                          )
                          const isLeader = user?.id === team.leader_id
                          const pendingReqs = (team.join_requests ?? []).filter(
                            (r) => r.status === 'pending',
                          )
                          const fullEvent = eventById.get(team.event_id)
                          const fillPct = Math.min(
                            100,
                            Math.round(
                              (members.length / Math.max(1, team.max_members)) *
                                100,
                            ),
                          )

                          return (
                            <div
                              key={team.id}
                              className="border-2 border-[#092C2B]/15 bg-white p-6"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    {isLeader ? (
                                      <span className="inline-flex items-center gap-1.5 bg-[#092C2B] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#C6FF3D]">
                                        <Crown className="h-3.5 w-3.5" />
                                        Team Leader
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1.5 border border-[#092C2B]/25 bg-[#F3F1E8] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#092C2B]">
                                        <Users className="h-3.5 w-3.5" />
                                        Team Member
                                      </span>
                                    )}

                                    {team.event && (
                                      <Link
                                        to={`/events/${team.event.id}`}
                                        className="bg-[#092C2B]/8 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#092C2B] hover:underline"
                                      >
                                        {team.event.title}
                                      </Link>
                                    )}

                                    {fullEvent && (
                                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#315453]">
                                        {getEventOrganisationInfo(fullEvent).name}
                                      </span>
                                    )}
                                  </div>

                                  <h3 className="mt-3 font-display text-2xl font-extrabold text-[#092C2B]">
                                    {team.name}
                                  </h3>
                                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#315453]">
                                    {team.description ||
                                      'No team pitch added yet.'}
                                  </p>
                                </div>

                                {/* Capacity & Recruitment Status */}
                                <div className="w-full border border-[#092C2B]/12 bg-[#FAF9F4] p-3.5 sm:w-64">
                                  <div className="flex items-center justify-between font-mono text-[11px] font-bold">
                                    <span>
                                      {members.length} / {team.max_members}{' '}
                                      Members
                                    </span>
                                    <span
                                      className={
                                        team.is_open && slotsLeft > 0
                                          ? 'text-[#092C2B]'
                                          : 'text-[#315453]'
                                      }
                                    >
                                      {slotsLeft === 0
                                        ? 'Full'
                                        : team.is_open
                                          ? `${slotsLeft} open`
                                          : 'Paused'}
                                    </span>
                                  </div>
                                  <div className="mt-2 h-2 w-full bg-[#092C2B]/12">
                                    <div
                                      className="h-full bg-[#092C2B] transition-all"
                                      style={{ width: `${fillPct}%` }}
                                    />
                                  </div>
                                  <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-[#315453]">
                                    {team.is_open && slotsLeft > 0
                                      ? 'Looking for Teammates: On'
                                      : slotsLeft === 0
                                        ? 'Squad at full capacity'
                                        : 'Looking for Teammates: Off'}
                                  </p>
                                </div>
                              </div>

                              {/* Required Skills */}
                              {team.preferred_skills.length > 0 && (
                                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                                  <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#315453]">
                                    Skills:
                                  </span>
                                  {team.preferred_skills.map((skill) => (
                                    <span
                                      key={skill}
                                      className="border border-[#092C2B]/15 bg-[#F3F1E8] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#092C2B]"
                                    >
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              )}

                              {/* Pending Requests Alert for Leader */}
                              {isLeader && pendingReqs.length > 0 && (
                                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-[#092C2B]/25 bg-[#C6FF3D]/35 px-4 py-3">
                                  <div className="text-xs font-semibold text-[#092C2B]">
                                    <span className="font-mono font-bold uppercase">
                                      {pendingReqs.length} pending request
                                      {pendingReqs.length === 1 ? '' : 's'}
                                    </span>{' '}
                                    waiting for your review.
                                  </div>
                                  <Button
                                    variant="teal"
                                    size="sm"
                                    onClick={() => switchTab('requests')}
                                  >
                                    Review in Requests
                                  </Button>
                                </div>
                              )}

                              {/* Membership Roster & Leader Controls */}
                              <div className="mt-5 border border-[#092C2B]/12 bg-[#FAF9F4] p-4">
                                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#315453]">
                                  Squad Roster ({members.length} of{' '}
                                  {team.max_members})
                                </p>
                                <div className="mt-3 divide-y divide-[#092C2B]/10">
                                  {members.map((m) => {
                                    const memberIsLeader =
                                      m.member_role === 'leader' ||
                                      m.student_id === team.leader_id
                                    return (
                                      <div
                                        key={m.id}
                                        className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                                      >
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="text-sm font-semibold text-[#092C2B]">
                                            {m.student?.full_name || 'Student'}
                                          </span>
                                          {m.student?.department && (
                                            <span className="font-mono text-[11px] text-[#315453]">
                                              {m.student.department}
                                              {m.student.semester
                                                ? ` • ${m.student.semester}`
                                                : ''}
                                            </span>
                                          )}
                                          <span
                                            className={`px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                                              memberIsLeader
                                                ? 'bg-[#092C2B] text-[#C6FF3D]'
                                                : 'bg-white text-[#092C2B] ring-1 ring-[#092C2B]/15'
                                            }`}
                                          >
                                            {memberIsLeader
                                              ? 'Leader'
                                              : 'Member'}
                                          </span>
                                        </div>

                                        {isLeader && !memberIsLeader && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setConfirmAction({
                                                type: 'remove-member',
                                                team,
                                                memberId: m.student_id,
                                                memberName:
                                                  m.student?.full_name ||
                                                  'this member',
                                              })
                                            }
                                            className="inline-flex cursor-pointer items-center gap-1 border border-red-200 bg-white px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-red-800 hover:bg-red-50"
                                          >
                                            <UserMinus className="h-3 w-3" />
                                            Remove
                                          </button>
                                        )}
                                      </div>
                                    )
                                  })}
                                </div>
                              </div>

                              {/* Card Footer Actions */}
                              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#092C2B]/10 pt-4">
                                <span className="font-mono text-[11px] text-[#315453]">
                                  {team.event?.event_date
                                    ? `Event date: ${formatEventDate(team.event.event_date)}`
                                    : 'Upcoming competition'}
                                </span>

                                <div className="flex flex-wrap items-center gap-2.5">
                                  {isLeader ? (
                                    <>
                                      <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => openEditTeamModal(team)}
                                      >
                                        <Edit3 className="h-3.5 w-3.5" />
                                        Edit Details
                                      </Button>
                                      {slotsLeft > 0 && (
                                        <Button
                                          variant="outline-dark"
                                          size="sm"
                                          onClick={() =>
                                            handleToggleRecruitment(team)
                                          }
                                        >
                                            {team.is_open ? (
                                              <>
                                                <Lock className="h-3.5 w-3.5" />
                                                Disable Recruitment
                                              </>
                                            ) : (
                                              <>
                                                <LockOpen className="h-3.5 w-3.5" />
                                                Enable Looking for Teammates
                                              </>
                                            )}
                                        </Button>
                                      )}
                                    </>
                                  ) : (
                                    <Button
                                      variant="outline-dark"
                                      size="sm"
                                      onClick={() =>
                                        setConfirmAction({ type: 'leave', team })
                                      }
                                    >
                                      <LeaveIcon className="h-3.5 w-3.5" />
                                      Leave Team
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <EmptyState
                        title="You haven't joined or created any teams yet"
                        description="Launch your own squad for an upcoming TeamUp-enabled event or browse open squads looking for your skills."
                        action={
                          <div className="flex flex-wrap justify-center gap-2.5">
                            <Button
                              variant="lime"
                              size="sm"
                              onClick={() => switchTab('create')}
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Create Team
                            </Button>
                            <Button
                              variant="outline-dark"
                              size="sm"
                              onClick={() => switchTab('find')}
                            >
                              Find Teams
                            </Button>
                          </div>
                        }
                      />
                    ))}
                </div>
              </section>
            )}

            {/* ============================================================
                TAB 3: CREATE TEAM
               ============================================================ */}
            {activeTab === 'create' && (
              <section aria-label="Create Team">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-[#092C2B]">
                    Create a TeamUp Squad
                  </h2>
                  <p className="mt-0.5 text-sm text-[#315453]">
                    Select an eligible event, set your capacity and open slots,
                    and publish your squad immediately to My Teams and Find
                    Teams.
                  </p>
                </div>

                <div className="mt-6">
                  {renderAuthOrRoleGate('Create Team') ?? (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                      <form
                        onSubmit={handleCreateTeam}
                        className="space-y-5 border-2 border-[#092C2B]/15 bg-white p-6 lg:col-span-7"
                      >
                        <div>
                          <label
                            htmlFor="create-team-event"
                            className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]"
                          >
                            Eligible Team Event *
                          </label>
                          <select
                            id="create-team-event"
                            value={newTeamEventId}
                            onChange={(e) => {
                              const id = e.target.value
                              setNewTeamEventId(id)
                              const ev = teamEvents.find(
                                (item) => item.id === id,
                              )
                              if (ev) {
                                setNewMaxMembers(
                                  Math.max(2, ev.max_team_size || 4),
                                )
                              }
                            }}
                            className="mt-1.5 h-11 w-full border border-[#092C2B]/20 bg-[#FAF9F4] px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
                          >
                            {teamEvents.map((ev) => {
                              const joined = studentJoinedEventIds.has(ev.id)
                              return (
                                <option key={ev.id} value={ev.id}>
                                  {ev.title} ({Math.max(2, ev.min_team_size)}–
                                  {Math.max(2, ev.max_team_size)} members)
                                  {joined ? ' — Already in a team' : ''}
                                </option>
                              )
                            })}
                          </select>
                          {studentJoinedEventIds.has(newTeamEventId) && (
                            <p className="mt-1.5 font-mono text-[11px] text-amber-800">
                              You are already part of a squad for this event.
                              Pick another eligible event or leave your existing
                              squad first.
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="create-team-name"
                            className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]"
                          >
                            Team Name *
                          </label>
                          <input
                            id="create-team-name"
                            type="text"
                            value={newTeamName}
                            onChange={(e) => setNewTeamName(e.target.value)}
                            placeholder="e.g., Team NeuralSpark"
                            className="mt-1.5 h-11 w-full border border-[#092C2B]/20 bg-[#FAF9F4] px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
                          />
                        </div>

                        {/* Team Size & Available Slots */}
                        <div className="grid grid-cols-1 gap-4 border border-[#092C2B]/12 bg-[#FAF9F4] p-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="create-team-size"
                              className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]"
                            >
                              Total Team Size ({createMinSize}–{createMaxSize})
                              *
                            </label>
                            <input
                              id="create-team-size"
                              type="number"
                              min={createMinSize}
                              max={createMaxSize}
                              value={clampedCreateSize}
                              onChange={(e) =>
                                setNewMaxMembers(Number(e.target.value))
                              }
                              className="mt-1.5 h-10 w-full border border-[#092C2B]/20 bg-white px-3 text-sm font-semibold text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="create-open-slots"
                              className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]"
                            >
                              Available Slots (Recruiting)
                            </label>
                            <input
                              id="create-open-slots"
                              type="number"
                              min={Math.max(1, createMinSize - 1)}
                              max={Math.max(1, createMaxSize - 1)}
                              value={availableSlotsForNewTeam}
                              onChange={(e) =>
                                setNewMaxMembers(Number(e.target.value) + 1)
                              }
                              className="mt-1.5 h-10 w-full border border-[#092C2B]/20 bg-white px-3 text-sm font-semibold text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
                            />
                            <p className="mt-1 font-mono text-[10px] text-[#315453]">
                              1 Leader (You) + {availableSlotsForNewTeam} open
                              slot{availableSlotsForNewTeam === 1 ? '' : 's'}
                            </p>
                          </div>
                        </div>

                        {/* Required Skills Builder */}
                        <div>
                          <label
                            htmlFor="create-team-skills"
                            className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]"
                          >
                            Required Skills
                          </label>
                          <div className="mt-1.5 flex gap-2">
                            <input
                              id="create-team-skills"
                              type="text"
                              value={newSkillsInput}
                              onChange={(e) =>
                                setNewSkillsInput(e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault()
                                  handleAddSkillTag(newSkillsInput)
                                  setNewSkillsInput('')
                                }
                              }}
                              placeholder="Type skills (e.g. React, FastAPI) and click Add"
                              className="h-10 flex-1 border border-[#092C2B]/20 bg-[#FAF9F4] px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
                            />
                            <Button
                              type="button"
                              variant="secondary"
                              size="md"
                              onClick={() => {
                                handleAddSkillTag(newSkillsInput)
                                setNewSkillsInput('')
                              }}
                            >
                              Add
                            </Button>
                          </div>

                          {newSkillTags.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {newSkillTags.map((skill) => (
                                <span
                                  key={skill}
                                  className="inline-flex items-center gap-1.5 bg-[#092C2B] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#C6FF3D]"
                                >
                                  {skill}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setNewSkillTags((prev) =>
                                        prev.filter((s) => s !== skill),
                                      )
                                    }
                                    aria-label={`Remove ${skill}`}
                                    className="cursor-pointer hover:text-white"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="mt-3">
                            <p className="font-mono text-[10px] uppercase tracking-wider text-[#315453]">
                              Quick pick skills:
                            </p>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {SUGGESTED_SKILLS.map((skill) => {
                                const selected = newSkillTags.some(
                                  (s) => s.toLowerCase() === skill.toLowerCase(),
                                )
                                return (
                                  <button
                                    key={skill}
                                    type="button"
                                    onClick={() =>
                                      handleToggleSuggestedSkill(skill)
                                    }
                                    className={`cursor-pointer border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                                      selected
                                        ? 'border-[#092C2B] bg-[#C6FF3D] font-bold text-[#092C2B]'
                                        : 'border-[#092C2B]/15 bg-[#FAF9F4] text-[#315453] hover:border-[#092C2B]'
                                    }`}
                                  >
                                    {selected ? `✓ ${skill}` : `+ ${skill}`}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="create-team-description"
                            className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]"
                          >
                            Team Description &amp; Pitch
                          </label>
                          <textarea
                            id="create-team-description"
                            rows={3}
                            value={newDescription}
                            onChange={(e) => setNewDescription(e.target.value)}
                            placeholder="Describe your idea, roles you are filling, and how teammates can collaborate..."
                            className="mt-1.5 w-full border border-[#092C2B]/20 bg-[#FAF9F4] p-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <label className="flex cursor-pointer items-start gap-3 border border-[#092C2B]/20 bg-[#FAF9F4] p-4 transition-colors hover:border-[#092C2B]">
                          <input
                            id="create-looking-for-teammates"
                            type="checkbox"
                            checked={newLookingForTeammates}
                            onChange={(e) =>
                              setNewLookingForTeammates(e.target.checked)
                            }
                            className="mt-0.5 h-4 w-4 accent-[#092C2B]"
                          />
                          <div>
                            <span className="block font-mono text-xs font-bold uppercase tracking-wider text-[#092C2B]">
                              Looking for Teammates
                            </span>
                            <span className="mt-0.5 block text-xs text-[#315453]">
                              {newLookingForTeammates
                                ? 'Enabled — your squad will appear in Find Teams so eligible students can send join requests.'
                                : 'Disabled — your squad will appear under My Teams only and new join requests will be blocked.'}
                            </span>
                          </div>
                        </label>

                        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#092C2B]/10 pt-4">
                          <Button
                            type="button"
                            variant="secondary"
                            size="md"
                            onClick={() => switchTab('find')}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            variant="lime"
                            size="md"
                            disabled={
                              creating ||
                              teamEvents.length === 0 ||
                              studentJoinedEventIds.has(newTeamEventId)
                            }
                          >
                            <Plus className="h-4 w-4" />
                            {creating ? 'Creating Squad...' : 'Publish Team'}
                          </Button>
                        </div>
                      </form>

                      {/* Live Squad Card Preview */}
                      <aside className="space-y-4 lg:col-span-5">
                        <div className="border-2 border-[#092C2B] bg-[#092C2B] p-6 text-[#F3F1E8]">
                          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#C6FF3D]">
                            Live Squad Card Preview
                          </p>
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                            <span className="bg-[#F3F1E8]/12 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F3F1E8]">
                              {selectedCreateEvent?.title ?? 'Select Event'}
                            </span>
                            <span
                              className={`px-2.5 py-1 font-mono text-[11px] font-bold ${
                                newLookingForTeammates
                                  ? 'bg-[#C6FF3D] text-[#092C2B]'
                                  : 'bg-[#F3F1E8]/15 text-[#F3F1E8]'
                              }`}
                            >
                              {newLookingForTeammates
                                ? `${availableSlotsForNewTeam} slot${availableSlotsForNewTeam === 1 ? '' : 's'} open`
                                : 'Looking for Teammates: Off'}
                            </span>
                          </div>
                          <h3 className="mt-4 font-display text-2xl font-extrabold text-[#F3F1E8]">
                            {newTeamName.trim() || 'Your Team Name'}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#F3F1E8]/78">
                            {newDescription.trim() ||
                              'Your project pitch and teammate expectations will appear here on Find Teams.'}
                          </p>
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {(newSkillTags.length > 0
                              ? newSkillTags
                              : ['Skills you add']
                            ).map((skill) => (
                              <span
                                key={skill}
                                className="border border-[#F3F1E8]/20 bg-[#061F1E] px-2.5 py-0.5 font-mono text-[11px] text-[#C6FF3D]"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                          <div className="mt-5 border-t border-[#F3F1E8]/15 pt-3 font-mono text-[11px] text-[#F3F1E8]/75">
                            Leader: {profile?.full_name ?? 'You'} • Capacity: 1/
                            {clampedCreateSize}
                          </div>
                        </div>

                        <div className="border border-[#092C2B]/15 bg-white p-5">
                          <h3 className="font-display text-base font-extrabold text-[#092C2B]">
                            TeamUp Guidelines
                          </h3>
                          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#315453]">
                            <li>
                              • You automatically become the{' '}
                              <strong className="text-[#092C2B]">
                                Team Leader
                              </strong>{' '}
                              (1st slot occupied).
                            </li>
                            <li>
                              • Students can belong to one squad per event to
                              prevent duplicate competition entries.
                            </li>
                            <li>
                              • Recruitment closes automatically once all{' '}
                              {clampedCreateSize} slots are filled.
                            </li>
                          </ul>
                        </div>
                      </aside>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ============================================================
                TAB 4: REQUESTS (INCOMING & OUTGOING)
               ============================================================ */}
            {activeTab === 'requests' && (
              <section aria-label="Requests">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold text-[#092C2B]">
                      Join Requests
                    </h2>
                    <p className="mt-0.5 text-sm text-[#315453]">
                      Review incoming applicants for teams you lead and track
                      requests you have sent to other squads.
                    </p>
                  </div>

                  {/* Status Filter */}
                  {isStudent && (
                    <div className="flex flex-wrap items-center gap-1.5 border border-[#092C2B]/15 bg-white p-1">
                      {(
                        [
                          { id: 'all', label: 'All' },
                          { id: 'pending', label: 'Pending' },
                          { id: 'accepted', label: 'Accepted' },
                          { id: 'rejected', label: 'Rejected' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setRequestStatusFilter(opt.id)}
                          className={`cursor-pointer px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                            requestStatusFilter === opt.id
                              ? 'bg-[#092C2B] text-[#C6FF3D]'
                              : 'text-[#315453] hover:text-[#092C2B]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6">
                  {renderAuthOrRoleGate('Join Requests') ?? (
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                      {/* Panel A: Incoming Requests (Teams Student Leads) */}
                      <div className="border-2 border-[#092C2B]/15 bg-white p-6">
                        <div className="flex items-center justify-between border-b border-[#092C2B]/10 pb-4">
                          <div className="flex items-center gap-2">
                            <Inbox className="h-4 w-4 text-[#092C2B]" />
                            <h3 className="font-display text-lg font-extrabold text-[#092C2B]">
                              Incoming Requests
                            </h3>
                          </div>
                          <span className="bg-[#C6FF3D] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#092C2B]">
                            {pendingIncomingCount} Pending
                          </span>
                        </div>

                        {filteredIncoming.length > 0 ? (
                          <div className="mt-4 space-y-3">
                            {filteredIncoming.map(({ team, request }) => {
                              const badge = getRequestStatusBadge(
                                request.status,
                              )
                              const StatusIcon = badge.Icon
                              const memberCount = (team.members ?? []).length
                              const isFull = memberCount >= team.max_members

                              return (
                                <div
                                  key={request.id}
                                  className="border border-[#092C2B]/12 bg-[#FAF9F4] p-4"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                      <p className="text-sm font-bold text-[#092C2B]">
                                        {request.student?.full_name || 'Student'}
                                        {request.student?.department && (
                                          <span className="ml-2 font-mono text-[11px] font-normal text-[#315453]">
                                            {request.student.department}
                                            {request.student.semester
                                              ? ` • ${request.student.semester}`
                                              : ''}
                                          </span>
                                        )}
                                      </p>
                                      <p className="mt-0.5 font-mono text-[11px] text-[#315453]">
                                        For{' '}
                                        <strong className="text-[#092C2B]">
                                          {team.name}
                                        </strong>{' '}
                                        ({memberCount}/{team.max_members}{' '}
                                        filled)
                                      </p>
                                    </div>

                                    <span
                                      className={`inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${badge.classes}`}
                                    >
                                      <StatusIcon className="h-3 w-3" />
                                      {badge.label}
                                    </span>
                                  </div>

                                  {request.message && (
                                    <p className="mt-2.5 text-xs leading-relaxed text-[#315453]">
                                      &ldquo;{request.message}&rdquo;
                                    </p>
                                  )}

                                  {request.skills.length > 0 && (
                                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                                      {request.skills.map((skill) => (
                                        <span
                                          key={skill}
                                          className="border border-[#092C2B]/12 bg-white px-2 py-0.5 font-mono text-[10px] text-[#092C2B]"
                                        >
                                          {skill}
                                        </span>
                                      ))}
                                    </div>
                                  )}

                                  {request.status === 'pending' && (
                                    <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[#092C2B]/10 pt-3">
                                      {isFull && (
                                        <span className="mr-auto font-mono text-[10px] font-semibold text-red-700">
                                          Squad is currently full
                                        </span>
                                      )}
                                      <Button
                                        variant="lime"
                                        size="sm"
                                        disabled={isFull}
                                        onClick={() =>
                                          handleRespondRequest(
                                            request.id,
                                            'accepted',
                                          )
                                        }
                                      >
                                        <Check className="h-3.5 w-3.5" />
                                        Accept
                                      </Button>
                                      <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={() =>
                                          handleRespondRequest(
                                            request.id,
                                            'rejected',
                                          )
                                        }
                                      >
                                        Reject
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        ) : (
                          <div className="py-10 text-center">
                            <p className="text-sm font-semibold text-[#092C2B]">
                              No incoming requests
                              {requestStatusFilter !== 'all'
                                ? ` (${requestStatusFilter})`
                                : ''}
                            </p>
                            <p className="mt-1 text-xs text-[#315453]">
                              When students ask to join a squad you lead, they
                              will appear here for review.
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Panel B: Outgoing Requests (Sent by Student) */}
                      <div className="border-2 border-[#092C2B]/15 bg-white p-6">
                        <div className="flex items-center justify-between border-b border-[#092C2B]/10 pb-4">
                          <div className="flex items-center gap-2">
                            <Send className="h-4 w-4 text-[#092C2B]" />
                            <h3 className="font-display text-lg font-extrabold text-[#092C2B]">
                              Outgoing Requests
                            </h3>
                          </div>
                          <span className="bg-[#F3F1E8] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#092C2B]">
                            {outgoingRequests.length} Sent
                          </span>
                        </div>

                        {filteredOutgoing.length > 0 ? (
                          <div className="mt-4 space-y-3">
                            {filteredOutgoing.map(({ team, request }) => {
                              const badge = getRequestStatusBadge(
                                request.status,
                              )
                              const StatusIcon = badge.Icon

                              return (
                                <div
                                  key={request.id}
                                  className="border border-[#092C2B]/12 bg-[#FAF9F4] p-4"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                      <p className="text-sm font-bold text-[#092C2B]">
                                        {team.name}
                                      </p>
                                      <p className="mt-0.5 font-mono text-[11px] text-[#315453]">
                                        {team.event?.title ?? 'Event'} • Leader:{' '}
                                        {team.leader?.full_name || 'Student'}
                                      </p>
                                    </div>

                                    <span
                                      className={`inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${badge.classes}`}
                                    >
                                      <StatusIcon className="h-3 w-3" />
                                      {badge.label}
                                    </span>
                                  </div>

                                  {request.message && (
                                    <p className="mt-2.5 text-xs leading-relaxed text-[#315453]">
                                      Your note: &ldquo;{request.message}&rdquo;
                                    </p>
                                  )}

                                  {request.skills.length > 0 && (
                                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                                      {request.skills.map((skill) => (
                                        <span
                                          key={skill}
                                          className="border border-[#092C2B]/12 bg-white px-2 py-0.5 font-mono text-[10px] text-[#092C2B]"
                                        >
                                          {skill}
                                        </span>
                                      ))}
                                    </div>
                                  )}

                                  {request.status === 'accepted' && (
                                    <div className="mt-3 flex justify-end border-t border-[#092C2B]/10 pt-3">
                                      <Button
                                        variant="outline-dark"
                                        size="sm"
                                        onClick={() => switchTab('my-teams')}
                                      >
                                        Open in My Teams
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        ) : (
                          <div className="py-10 text-center">
                            <p className="text-sm font-semibold text-[#092C2B]">
                              No outgoing requests
                              {requestStatusFilter !== 'all'
                                ? ` (${requestStatusFilter})`
                                : ''}
                            </p>
                            <p className="mt-1 text-xs text-[#315453]">
                              Explore open squads under Find Teams to send a
                              join request.
                            </p>
                            <Button
                              variant="outline-dark"
                              size="sm"
                              className="mt-4"
                              onClick={() => switchTab('find')}
                            >
                              Browse Find Teams
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Squad Detail Modal (Open from Find Teams) */}
      {detailTeam && (() => {
        const members = detailTeam.members ?? []
        const slotsLeft = Math.max(0, detailTeam.max_members - members.length)
        const isLeader = user?.id === detailTeam.leader_id
        const isMember = members.some((m) => m.student_id === user?.id)
        const alreadyInSameEvent =
          !isMember && studentJoinedEventIds.has(detailTeam.event_id)
        const existingRequest = (detailTeam.join_requests ?? []).find(
          (r) => r.student_id === user?.id,
        )
        const fullEvent = eventById.get(detailTeam.event_id)

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C2B]/65 p-4 backdrop-blur-xs"
            onClick={() => setDetailTeamId(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-team-title"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto border-2 border-[#092C2B] bg-white p-6 shadow-xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#092C2B]/12 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {detailTeam.event && (
                      <Link
                        to={`/events/${detailTeam.event.id}`}
                        className="bg-[#092C2B]/8 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#092C2B] hover:underline"
                      >
                        {detailTeam.event.title}
                      </Link>
                    )}
                    {fullEvent && (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#315453]">
                        {getEventOrganisationInfo(fullEvent).name}
                      </span>
                    )}
                  </div>
                  <h2
                    id="detail-team-title"
                    className="mt-2.5 font-display text-2xl font-extrabold text-[#092C2B]"
                  >
                    {detailTeam.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailTeamId(null)}
                  aria-label="Close squad details"
                  className="cursor-pointer p-1 text-[#315453] hover:bg-[#F3F1E8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#315453]">
                  Leader: {detailTeam.leader?.full_name || 'Student'}
                  {detailTeam.leader?.department
                    ? ` (${detailTeam.leader.department})`
                    : ''}
                </span>
                <span
                  className={`px-2.5 py-1 font-mono text-[11px] font-bold ${
                    detailTeam.is_open && slotsLeft > 0
                      ? 'bg-[#C6FF3D] text-[#092C2B]'
                      : 'bg-[#F3F1E8] text-[#315453]'
                  }`}
                >
                  {slotsLeft === 0
                    ? 'Team Full'
                    : detailTeam.is_open
                      ? `${slotsLeft} slot${slotsLeft === 1 ? '' : 's'} available`
                      : 'Looking for Teammates: Off'}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#315453]">
                {detailTeam.description ||
                  'Looking for motivated teammates to collaborate on this event.'}
              </p>

              {detailTeam.preferred_skills.length > 0 && (
                <div className="mt-4">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#315453]">
                    Required Skills
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {detailTeam.preferred_skills.map((skill) => (
                      <span
                        key={skill}
                        className="border border-[#092C2B]/15 bg-[#F3F1E8] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#092C2B]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-5 border border-[#092C2B]/12 bg-[#FAF9F4] p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#315453]">
                  Current Roster ({members.length} / {detailTeam.max_members})
                </p>
                <div className="mt-2.5 space-y-2">
                  {members.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between bg-white px-3 py-2 text-xs ring-1 ring-[#092C2B]/10"
                    >
                      <span className="font-semibold text-[#092C2B]">
                        {m.student?.full_name || 'Member'}
                        {m.student?.department
                          ? ` • ${m.student.department}`
                          : ''}
                      </span>
                      <span className="font-mono text-[10px] uppercase text-[#315453]">
                        {m.member_role === 'leader' ? 'Leader' : 'Member'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#092C2B]/10 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setDetailTeamId(null)}
                >
                  Close
                </Button>

                {isLeader ? (
                  <Button
                    type="button"
                    variant="lime"
                    size="sm"
                    onClick={() => {
                      setDetailTeamId(null)
                      switchTab('my-teams')
                    }}
                  >
                    Manage in My Teams
                  </Button>
                ) : isMember ? (
                  <Button
                    type="button"
                    variant="outline-dark"
                    size="sm"
                    onClick={() => {
                      setDetailTeamId(null)
                      switchTab('my-teams')
                    }}
                  >
                    View in My Teams
                  </Button>
                ) : existingRequest ? (
                  <Button
                    type="button"
                    variant="outline-dark"
                    size="sm"
                    onClick={() => {
                      setDetailTeamId(null)
                      switchTab('requests')
                    }}
                  >
                    Request {existingRequest.status} — View Requests
                  </Button>
                ) : alreadyInSameEvent ? (
                  <span className="font-mono text-xs text-[#315453]">
                    Already in a squad for this event
                  </span>
                ) : detailTeam.is_open && slotsLeft > 0 ? (
                  <Button
                    type="button"
                    variant="lime"
                    size="sm"
                    onClick={() => {
                      const target = detailTeam
                      setDetailTeamId(null)
                      if (!user) {
                        navigate('/login', { state: { from: '/teamup' } })
                        return
                      }
                      if (!isStudent) {
                        setError(
                          'Only student accounts can send TeamUp join requests.',
                        )
                        return
                      }
                      setModalError('')
                      setJoinTargetTeam(target)
                    }}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Request to Join
                  </Button>
                ) : (
                  <span className="font-mono text-xs text-[#315453]">
                    Not accepting join requests
                  </span>
                )}
              </div>
            </div>
          </div>
        )
      })()}

      {/* Edit Team Modal (Leader Only) */}
      {editingTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C2B]/65 p-4 backdrop-blur-xs"
          onClick={() => setEditingTeam(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-team-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg border-2 border-[#092C2B] bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#092C2B]/10 pb-3">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#315453]">
                  Leader Management
                </p>
                <h2
                  id="edit-team-title"
                  className="font-display text-xl font-extrabold text-[#092C2B]"
                >
                  Edit {editingTeam.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingTeam(null)}
                aria-label="Close edit modal"
                className="cursor-pointer p-1 text-[#315453] hover:bg-[#F3F1E8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTeamEdit} className="mt-5 space-y-4">
              {modalError && <ErrorBanner message={modalError} />}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                    Team Name *
                  </label>
                  <input
                    type="text"
                    value={editTeamName}
                    onChange={(e) => setEditTeamName(e.target.value)}
                    className="mt-1.5 h-10 w-full border border-[#092C2B]/20 bg-[#FAF9F4] px-3 text-sm text-[#092C2B]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                    Team Size *
                  </label>
                  <input
                    type="number"
                    min={Math.max(2, (editingTeam.members ?? []).length)}
                    max={Math.max(
                      2,
                      eventById.get(editingTeam.event_id)?.max_team_size ??
                        editingTeam.event?.max_team_size ??
                        10,
                    )}
                    value={editMaxMembers}
                    onChange={(e) => setEditMaxMembers(Number(e.target.value))}
                    className="mt-1.5 h-10 w-full border border-[#092C2B]/20 bg-[#FAF9F4] px-3 text-sm text-[#092C2B]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={editSkillsInput}
                  onChange={(e) => setEditSkillsInput(e.target.value)}
                  className="mt-1.5 h-10 w-full border border-[#092C2B]/20 bg-[#FAF9F4] px-3 text-sm text-[#092C2B]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                  Description &amp; Notes
                </label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="mt-1.5 w-full border border-[#092C2B]/20 bg-[#FAF9F4] p-3 text-sm text-[#092C2B]"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 border border-[#092C2B]/12 bg-[#FAF9F4] px-3 py-2.5 text-xs font-medium text-[#092C2B]">
                <input
                  type="checkbox"
                  checked={editIsOpen}
                  disabled={(editingTeam.members ?? []).length >= editMaxMembers}
                  onChange={(e) => setEditIsOpen(e.target.checked)}
                  className="h-4 w-4 accent-[#092C2B]"
                />
                Looking for Teammates (visible in Find Teams &amp; accepting join requests)
              </label>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setEditingTeam(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="lime"
                  size="md"
                  disabled={savingEdit}
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Join Request Modal */}
      {joinTargetTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C2B]/65 p-4 backdrop-blur-xs"
          onClick={() => setJoinTargetTeam(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="join-team-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md border-2 border-[#092C2B] bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#092C2B]/10 pb-3">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#315453]">
                  {joinTargetTeam.event?.title ?? 'TeamUp Squad'}
                </p>
                <h2
                  id="join-team-title"
                  className="font-display text-lg font-extrabold text-[#092C2B]"
                >
                  Request to Join {joinTargetTeam.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setJoinTargetTeam(null)}
                aria-label="Close join dialog"
                className="cursor-pointer p-1 text-[#315453] hover:bg-[#F3F1E8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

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
                  placeholder="e.g., TypeScript, Figma, Python"
                  className="mt-1.5 h-10 w-full border border-[#092C2B]/20 bg-[#FAF9F4] px-3 text-sm text-[#092C2B]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                  Message to Team Leader
                </label>
                <textarea
                  rows={3}
                  value={joinMessage}
                  onChange={(e) => setJoinMessage(e.target.value)}
                  placeholder="Share how you can contribute to the team..."
                  className="mt-1.5 w-full border border-[#092C2B]/20 bg-[#FAF9F4] p-3 text-sm text-[#092C2B]"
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
                  variant="lime"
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
            : confirmAction?.type === 'remove-member'
              ? `Remove ${confirmAction.memberName}?`
              : `Close recruitment for ${confirmAction?.team.name}?`
        }
        description={
          confirmAction?.type === 'leave'
            ? 'You will be removed from this squad and can join or create another team for this event.'
            : confirmAction?.type === 'remove-member'
              ? `${confirmAction.memberName} will be removed from this squad and notified.`
              : 'Students will no longer be able to submit new join requests to this squad until you reopen recruitment.'
        }
        confirmLabel={
          confirmAction?.type === 'leave'
            ? 'Leave Team'
            : confirmAction?.type === 'remove-member'
              ? 'Remove Member'
              : 'Close Recruitment'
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
