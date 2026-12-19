export type UserRole = 'student' | 'coordinator' | 'faculty'

export type EventCategory =
  | 'Technical'
  | 'Hackathon'
  | 'Workshop'
  | 'Cultural'
  | 'Music'
  | 'Dance'
  | 'Sports'
  | 'Social Impact'
  | 'Debate'
  | 'Quiz'
  | 'Workshops'
  | 'Hackathons'
  | 'Competitions'
  | 'Seminars'
  | 'Other'

export type EventStatus =
  | 'draft'
  | 'pending_approval'
  | 'changes_requested'
  | 'approved'
  | 'rejected'
  | 'published'
  | 'cancelled'

export type RegistrationMethod = 'internal' | 'external'

export type RegistrationType = 'individual' | 'team'

export type RegistrationStatus = 'registered' | 'cancelled'

export type TeamJoinRequestStatus = 'pending' | 'accepted' | 'rejected'

export type OrganisationType = 'Club / Organization' | 'Department Association'

export interface Profile {
  id: string
  email: string
  full_name: string
  student_id_code?: string | null
  role: UserRole
  department: string | null
  semester: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface OrganisationMemberRecord {
  id: string
  organisation_id: string
  profile_id: string
  member_role: 'coordinator' | 'faculty'
  contact_phone?: string | null
  is_demo_phone?: boolean
  profile?: Pick<Profile, 'id' | 'full_name' | 'email' | 'department'>
}

export interface OrganisationRecord {
  id: string
  slug: string
  name: string
  type: OrganisationType
  department: string | null
  description: string
  logo_url: string | null
  status: 'active' | 'inactive'
  created_at: string
  members?: OrganisationMemberRecord[]
}

export interface VenueRecord {
  id: string
  slug: string
  name: string
  building: string
  venue_type: string
  description: string | null
  status: 'active' | 'inactive'
  created_at: string
}

export interface EventRecord {
  id: string
  title: string
  description: string
  organisation_id: string
  category: EventCategory
  poster_url: string | null
  event_date: string
  start_time: string
  end_time: string
  registration_deadline: string
  venue_id: string | null
  custom_venue_name: string | null
  custom_venue_details: string | null
  registration_method?: RegistrationMethod
  external_registration_url?: string | null
  registration_type: RegistrationType
  teamup_enabled?: boolean
  max_participants: number
  min_team_size: number
  max_team_size: number
  additional_instructions: string | null
  contact_person_name?: string | null
  contact_phone?: string | null
  is_demo_contact?: boolean
  status: EventStatus
  is_featured: boolean
  is_historical_demo?: boolean
  created_by: string
  created_by_name?: string
  created_at: string
  updated_at: string
  organisation?: Pick<OrganisationRecord, 'id' | 'slug' | 'name' | 'type' | 'department'>
  venue?: Pick<VenueRecord, 'id' | 'slug' | 'name' | 'building' | 'venue_type'> | null
  registration_count?: number
}

export interface EventApprovalRecord {
  id: string
  event_id: string
  reviewer_id: string
  decision: 'approved' | 'changes_requested' | 'rejected'
  feedback: string | null
  created_at: string
  reviewer?: Pick<Profile, 'id' | 'full_name' | 'email'>
}

export interface RegistrationRecord {
  id: string
  event_id: string
  student_id: string
  team_id: string | null
  status: RegistrationStatus
  created_at: string
  updated_at: string
  event?: EventRecord
  student?: Pick<Profile, 'id' | 'full_name' | 'email' | 'department' | 'semester'>
}

export interface BookmarkRecord {
  id: string
  event_id: string
  student_id: string
  created_at: string
}

export interface TeamMemberRecord {
  id: string
  team_id: string
  student_id: string
  member_role: 'leader' | 'member'
  joined_at: string
  student?: Pick<Profile, 'id' | 'full_name' | 'email' | 'department' | 'semester'>
}

export interface TeamJoinRequestRecord {
  id: string
  team_id: string
  student_id: string
  message: string
  skills: string[]
  status: TeamJoinRequestStatus
  created_at: string
  student?: Pick<Profile, 'id' | 'full_name' | 'email' | 'department' | 'semester'>
}

export interface TeamRecord {
  id: string
  event_id: string
  name: string
  leader_id: string
  max_members: number
  preferred_skills: string[]
  description: string
  is_open: boolean
  created_at: string
  event?: Pick<EventRecord, 'id' | 'title' | 'event_date' | 'min_team_size' | 'max_team_size'>
  leader?: Pick<Profile, 'id' | 'full_name' | 'email' | 'department'>
  members?: TeamMemberRecord[]
  join_requests?: TeamJoinRequestRecord[]
}

export interface NotificationRecord {
  id: string
  recipient_id: string
  type: string
  title: string
  body: string
  link: string | null
  is_read: boolean
  created_at: string
}
