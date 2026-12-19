import { toFriendlyActionError } from '../lib/formatters'
import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase'
import {
  closeDemoTeamRecruitment,
  createDemoTeam,
  getDemoTeams,
  isJudgeDemoActive,
  leaveDemoTeam,
  removeDemoTeamMember,
  requestDemoJoinTeam,
  respondDemoJoinRequest,
  updateDemoTeam,
} from './demoStore'
import type { TeamJoinRequestRecord, TeamRecord } from '../types/database'

const TEAM_SELECT = `
  *,
  event:events(id, title, event_date, min_team_size, max_team_size),
  leader:profiles(id, full_name, department),
  members:team_members(
    id,
    team_id,
    student_id,
    member_role,
    joined_at,
    student:profiles(id, full_name, department, semester)
  ),
  join_requests:team_join_requests(
    id,
    team_id,
    student_id,
    message,
    skills,
    status,
    created_at,
    student:profiles(id, full_name, department, semester)
  )
`

export async function fetchTeams(eventId?: string): Promise<TeamRecord[]> {
  if (!isSupabaseConfigured || !supabase || isJudgeDemoActive()) {
    return getDemoTeams(eventId)
  }

  try {
    let query = supabase
      .from('teams')
      .select(TEAM_SELECT)
      .order('created_at', { ascending: false })

    if (eventId) {
      query = query.eq('event_id', eventId)
    }

    const { data, error } = await query
    if (error) return getDemoTeams(eventId)

    const dbTeams = (data ?? []) as TeamRecord[]
    if (dbTeams.length === 0 && !eventId) return getDemoTeams()
    return dbTeams
  } catch {
    return getDemoTeams(eventId)
  }
}

export async function createTeam(params: {
  eventId: string
  name: string
  leaderId: string
  maxMembers: number
  preferredSkills: string[]
  description: string
  isOpen?: boolean
}): Promise<TeamRecord> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    return createDemoTeam(params)
  }

  const client = requireSupabase()
  const { data, error } = await client
    .from('teams')
    .insert({
      event_id: params.eventId,
      name: params.name.trim(),
      leader_id: params.leaderId,
      max_members: params.maxMembers,
      preferred_skills: params.preferredSkills,
      description: params.description.trim(),
      is_open: params.isOpen ?? true,
    })
    .select(TEAM_SELECT)
    .single()

  if (error) throw toFriendlyActionError(error, 'Could not create team. Please try again.')
  return data as TeamRecord
}

export async function requestToJoinTeam(params: {
  teamId: string
  studentId: string
  message: string
  skills: string[]
}): Promise<TeamJoinRequestRecord> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    return requestDemoJoinTeam(params)
  }

  const client = requireSupabase()
  const { data, error } = await client
    .from('team_join_requests')
    .insert({
      team_id: params.teamId,
      student_id: params.studentId,
      message: params.message.trim(),
      skills: params.skills,
      status: 'pending',
    })
    .select('*')
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error('You have already sent a join request to this team.')
    }
    throw toFriendlyActionError(error, 'Could not send join request. Please try again.')
  }
  return data as TeamJoinRequestRecord
}

export async function respondToJoinRequest(
  requestId: string,
  decision: 'accepted' | 'rejected',
): Promise<void> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    respondDemoJoinRequest(requestId, decision)
    return
  }

  const client = requireSupabase()
  const { error } = await client.rpc('respond_to_team_join_request', {
    p_request_id: requestId,
    p_decision: decision,
  })

  if (error) throw toFriendlyActionError(error, 'Could not update join request.')
}

export async function leaveTeam(
  teamId: string,
  studentId: string,
): Promise<void> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    leaveDemoTeam(teamId, studentId)
    return
  }

  const client = requireSupabase()
  const { error } = await client
    .from('team_members')
    .delete()
    .eq('team_id', teamId)
    .eq('student_id', studentId)

  if (error) throw toFriendlyActionError(error, 'Could not leave team. Please try again.')
}

export async function updateTeam(params: {
  teamId: string
  leaderId: string
  name: string
  description: string
  preferredSkills: string[]
  maxMembers: number
  isOpen: boolean
}): Promise<TeamRecord> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    return updateDemoTeam(params)
  }

  const client = requireSupabase()
  const { data, error } = await client
    .from('teams')
    .update({
      name: params.name.trim(),
      description: params.description.trim(),
      preferred_skills: params.preferredSkills,
      max_members: params.maxMembers,
      is_open: params.isOpen,
    })
    .eq('id', params.teamId)
    .eq('leader_id', params.leaderId)
    .select(TEAM_SELECT)
    .single()

  if (error) throw toFriendlyActionError(error, 'Could not update team details.')
  return data as TeamRecord
}

export async function removeTeamMember(
  teamId: string,
  leaderId: string,
  memberStudentId: string,
): Promise<void> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    removeDemoTeamMember(teamId, leaderId, memberStudentId)
    return
  }

  const client = requireSupabase()
  const { error } = await client
    .from('team_members')
    .delete()
    .eq('team_id', teamId)
    .eq('student_id', memberStudentId)

  if (error) throw toFriendlyActionError(error, 'Could not remove team member.')
}

export async function closeTeamRecruitment(teamId: string): Promise<void> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    closeDemoTeamRecruitment(teamId)
    return
  }

  const client = requireSupabase()
  const { error } = await client
    .from('teams')
    .update({ is_open: false })
    .eq('id', teamId)

  if (error) throw toFriendlyActionError(error, 'Could not update recruitment status.')
}
