import { CAMPUS_EVENTS, FEATURED_EVENT, TEAMUP_PREVIEWS } from '../data/events'
import { getOrganizationById, ORGANIZATIONS } from '../data/organizations'
import { VENUES } from '../data/venues'
import { validateIndianPhone } from '../lib/formatters'
import type {
  EventApprovalRecord,
  EventCategory,
  EventRecord,
  EventStatus,
  NotificationRecord,
  OrganisationRecord,
  Profile,
  RegistrationMethod,
  RegistrationRecord,
  RegistrationType,
  TeamJoinRequestRecord,
  TeamRecord,
  VenueRecord,
} from '../types/database'
import type { CampusEvent } from '../types/event'

export interface DemoAccountCredential {
  email: string
  password: string
  role: 'student' | 'coordinator' | 'faculty'
  label: string
  organisationName?: string
  profile: Profile
  assignedOrganisationId?: string
}

export const DEMO_ACCOUNTS: DemoAccountCredential[] = [
  {
    email: 'aarav.student@rset.edu.in',
    password: 'DemoStudent#2027',
    role: 'student',
    label: 'Aarav — Student',
    profile: {
      id: 'demo-student-1',
      email: 'aarav.student@rset.edu.in',
      full_name: 'Aarav Menon',
      student_id_code: 'RSET24CS042',
      role: 'student',
      department: 'CSE',
      semester: 'S6',
      avatar_url: null,
      created_at: '2026-09-01T08:00:00Z',
      updated_at: '2026-09-01T08:00:00Z',
    },
  },
  {
    email: 'meera.student@rset.edu.in',
    password: 'DemoMeera#2027',
    role: 'student',
    label: 'Meera — Student',
    profile: {
      id: 'demo-student-2',
      email: 'meera.student@rset.edu.in',
      full_name: 'Meera Nair',
      student_id_code: 'RSET24EC018',
      role: 'student',
      department: 'ECE',
      semester: 'S6',
      avatar_url: null,
      created_at: '2026-09-01T08:00:00Z',
      updated_at: '2026-09-01T08:00:00Z',
    },
  },
  {
    email: 'nandini.coord@rset.edu.in',
    password: 'DemoCoord#2027',
    role: 'coordinator',
    label: 'Coordinator (Cyberblitz)',
    organisationName: 'Cyberblitz (CSE)',
    assignedOrganisationId: 'cyberblitz',
    profile: {
      id: 'demo-coord-cyberblitz',
      email: 'nandini.coord@rset.edu.in',
      full_name: 'Nandini Nair',
      student_id_code: 'RSET23CS019',
      role: 'coordinator',
      department: 'CSE',
      semester: 'S8',
      avatar_url: null,
      created_at: '2026-09-01T08:00:00Z',
      updated_at: '2026-09-01T08:00:00Z',
    },
  },
  {
    email: 'faculty.cse@rset.edu.in',
    password: 'DemoFaculty#2027',
    role: 'faculty',
    label: 'Faculty (Cyberblitz)',
    organisationName: 'Cyberblitz (CSE)',
    assignedOrganisationId: 'cyberblitz',
    profile: {
      id: 'demo-faculty-cyberblitz',
      email: 'faculty.cse@rset.edu.in',
      full_name: 'Dr. Rajeshwari Menon',
      student_id_code: 'FAC-CSE-104',
      role: 'faculty',
      department: 'CSE',
      semester: null,
      avatar_url: null,
      created_at: '2026-09-01T08:00:00Z',
      updated_at: '2026-09-01T08:00:00Z',
    },
  },
  {
    email: 'rohan.iedc@rset.edu.in',
    password: 'DemoIedc#2027',
    role: 'coordinator',
    label: 'Coordinator (IEDC)',
    organisationName: 'IEDC',
    assignedOrganisationId: 'iedc',
    profile: {
      id: 'demo-coord-iedc',
      email: 'rohan.iedc@rset.edu.in',
      full_name: 'Rohan Varma',
      student_id_code: 'RSET23EC031',
      role: 'coordinator',
      department: 'ECE',
      semester: 'S8',
      avatar_url: null,
      created_at: '2026-09-01T08:00:00Z',
      updated_at: '2026-09-01T08:00:00Z',
    },
  },
  {
    email: 'faculty.iedc@rset.edu.in',
    password: 'DemoIedcFac#2027',
    role: 'faculty',
    label: 'Faculty (IEDC)',
    organisationName: 'IEDC',
    assignedOrganisationId: 'iedc',
    profile: {
      id: 'demo-faculty-iedc',
      email: 'faculty.iedc@rset.edu.in',
      full_name: 'Prof. Meera Thomas',
      student_id_code: 'FAC-ECE-088',
      role: 'faculty',
      department: 'ECE',
      semester: null,
      avatar_url: null,
      created_at: '2026-09-01T08:00:00Z',
      updated_at: '2026-09-01T08:00:00Z',
    },
  },
]

const VENUES_LIST: VenueRecord[] = VENUES.map((v) => ({
  id: v.id,
  slug: v.id,
  name: v.name,
  building: v.building,
  venue_type: v.venueType,
  description: v.description ?? null,
  status: v.status,
  created_at: '2026-09-01T08:00:00Z',
}))

function buildOrganisationsList(): OrganisationRecord[] {
  return ORGANIZATIONS.map((org) => {
    const assignedCoord = DEMO_ACCOUNTS.find(
      (a) => a.role === 'coordinator' && a.assignedOrganisationId === org.id,
    )
    const assignedFac = DEMO_ACCOUNTS.find(
      (a) => a.role === 'faculty' && a.assignedOrganisationId === org.id,
    )
    const members: NonNullable<OrganisationRecord['members']> = []

    const coordSource =
      org.assignedCoordinators.length > 0
        ? org.assignedCoordinators
        : assignedCoord
          ? [
              {
                id: assignedCoord.profile.id,
                name: assignedCoord.profile.full_name,
                email: assignedCoord.profile.email,
                phone: null,
                isDemoPhone: false,
              },
            ]
          : []

    coordSource.forEach((coord, index) => {
      const matchedDemo =
        assignedCoord && assignedCoord.profile.id === coord.id
          ? assignedCoord.profile
          : null

      members.push({
        id: index === 0 ? `om-${org.id}-coord` : `om-${org.id}-coord-${index + 1}`,
        organisation_id: org.id,
        profile_id: matchedDemo?.id ?? coord.id,
        member_role: 'coordinator',
        contact_phone: coord.phone ?? null,
        is_demo_phone: coord.isDemoPhone ?? false,
        profile: matchedDemo
          ? {
              id: matchedDemo.id,
              full_name: matchedDemo.full_name,
              email: matchedDemo.email,
              department: matchedDemo.department,
            }
          : {
              id: coord.id,
              full_name: coord.name,
              email: coord.email ?? '',
              department: org.department,
            },
      })
    })

    if (assignedFac || org.assignedFaculty) {
      const facProfile = assignedFac?.profile
      const facFallback = org.assignedFaculty
      members.push({
        id: `om-${org.id}-faculty`,
        organisation_id: org.id,
        profile_id: facProfile?.id ?? facFallback!.id,
        member_role: 'faculty',
        profile: facProfile
          ? {
              id: facProfile.id,
              full_name: facProfile.full_name,
              email: facProfile.email,
              department: facProfile.department,
            }
          : {
              id: facFallback!.id,
              full_name: facFallback!.name,
              email: facFallback!.email ?? '',
              department: org.department,
            },
      })
    }

    return {
      id: org.id,
      slug: org.id,
      name: org.name,
      type: org.type,
      department: org.department,
      description:
        org.department !== null
          ? `Department Association for ${org.department} at Rajagiri School of Engineering & Technology (RSET).`
          : `${org.name} student club / campus organisation at Rajagiri School of Engineering & Technology (RSET).`,
      logo_url: null,
      status: org.status,
      created_at: '2026-09-01T08:00:00Z',
      members,
    }
  })
}

function parseTeamSizeBounds(teamSize?: string): { min: number; max: number } {
  if (!teamSize) return { min: 1, max: 1 }
  const nums = teamSize.match(/\d+/g)?.map(Number) ?? []
  if (nums.length >= 2) {
    return { min: nums[0], max: Math.max(nums[0], nums[1]) }
  }
  if (nums.length === 1) {
    return { min: nums[0], max: nums[0] }
  }
  return { min: 2, max: 4 }
}

function mapSampleToEventRecord(
  sample: CampusEvent,
  isFeatured = false,
): EventRecord {
  const isoDate = sample.isoDate ?? '2027-02-01'
  const teamBounds = parseTeamSizeBounds(sample.teamSize)
  const org = getOrganizationById(sample.organizationId)
  const orgId = org?.id ?? sample.organizationId?.trim() ?? ''
  const sel = sample.venueSelection
  const venue =
    sel?.mode === 'registered'
      ? VENUES_LIST.find((v) => v.id === sel.venueId) ?? null
      : null

  return {
    id: sample.id,
    title: sample.title,
    description: sample.summary,
    organisation_id: orgId,
    category: sample.category,
    poster_url: sample.imageUrl,
    event_date: isoDate,
    start_time: '09:00:00',
    end_time: '17:00:00',
    registration_deadline: `${isoDate}T08:00:00Z`,
    venue_id: venue?.id ?? null,
    custom_venue_name:
      sample.venueSelection?.mode === 'custom'
        ? sample.venueSelection.venueName
        : null,
    custom_venue_details:
      sample.venueSelection?.mode === 'custom'
        ? sample.venueSelection.locationDetails ?? null
        : null,
    registration_method: 'internal',
    external_registration_url: null,
    registration_type: sample.teamSize ? 'team' : 'individual',
    teamup_enabled: Boolean(sample.teamSize),
    max_participants: 120,
    min_team_size: teamBounds.min,
    max_team_size: teamBounds.max,
    additional_instructions: null,
    contact_person_name: sample.contactPerson ?? null,
    contact_phone: sample.contactPhone ?? null,
    is_demo_contact: Boolean(sample.isDemoContact),
    status: 'published',
    is_featured: isFeatured,
    created_by: orgId ? `sample-coord-${orgId}` : 'sample',
    created_by_name: org?.name ?? 'Organization not specified',
    created_at: '2026-12-01T10:00:00Z',
    updated_at: '2026-12-01T10:00:00Z',
    organisation: org
      ? {
          id: org.id,
          slug: org.id,
          name: org.name,
          type: org.type,
          department: org.department,
        }
      : undefined,
    venue: venue
      ? {
          id: venue.id,
          slug: venue.slug,
          name: venue.name,
          building: venue.building,
          venue_type: venue.venue_type,
        }
      : null,
    registration_count: sample.id === 'csi-codestorm' ? 1 : 0,
  }
}

const VENUE_BY_ID = new Map(VENUES_LIST.map((v) => [v.id, v]))

function buildHistoricalDemoEvent(params: {
  id: string
  title: string
  organisationId: string
  category: EventCategory
  description: string
  eventDate: string
  startTime: string
  endTime: string
  venueId: string
  posterUrl: string
  registrationType: RegistrationType
  minTeamSize: number
  maxTeamSize: number
  maxParticipants: number
  registrationCount: number
  contactPersonName: string
  contactPhone: string
}): EventRecord {
  const org = getOrganizationById(params.organisationId)
  const venue = VENUE_BY_ID.get(params.venueId) ?? null

  return {
    id: params.id,
    title: params.title,
    description: params.description,
    organisation_id: org?.id ?? params.organisationId,
    category: params.category,
    poster_url: params.posterUrl,
    event_date: params.eventDate,
    start_time: params.startTime,
    end_time: params.endTime,
    registration_deadline: `${params.eventDate}T08:00:00Z`,
    venue_id: venue?.id ?? null,
    custom_venue_name: null,
    custom_venue_details: null,
    registration_method: 'internal',
    external_registration_url: null,
    registration_type: params.registrationType,
    teamup_enabled: params.registrationType === 'team',
    max_participants: params.maxParticipants,
    min_team_size: params.minTeamSize,
    max_team_size: params.maxTeamSize,
    additional_instructions: null,
    contact_person_name: params.contactPersonName,
    contact_phone: params.contactPhone,
    is_demo_contact: true,
    status: 'published',
    is_featured: false,
    is_historical_demo: true,
    created_by: 'historical-demo',
    created_by_name: org?.name ?? 'Historical Demo',
    created_at: `${params.eventDate}T08:00:00Z`,
    updated_at: `${params.eventDate}T18:00:00Z`,
    organisation: org
      ? {
          id: org.id,
          slug: org.id,
          name: org.name,
          type: org.type,
          department: org.department,
        }
      : undefined,
    venue: venue
      ? {
          id: venue.id,
          slug: venue.slug,
          name: venue.name,
          building: venue.building,
          venue_type: venue.venue_type,
        }
      : null,
    registration_count: params.registrationCount,
  }
}

const INITIAL_HISTORICAL_EVENTS: EventRecord[] = [
  buildHistoricalDemoEvent({
    id: 'past-codesprint-2026',
    title: 'CodeSprint 2026',
    organisationId: 'csi',
    category: 'Technical',
    description:
      'An inter-branch coding competition where students tackled programming challenges and competed to solve problems efficiently.',
    eventDate: '2026-10-14',
    startTime: '09:30:00',
    endTime: '13:30:00',
    venueId: 'lecture-hall-3',
    posterUrl: '/images/events/csi-codestorm.jpg',
    registrationType: 'team',
    minTeamSize: 1,
    maxTeamSize: 2,
    maxParticipants: 90,
    registrationCount: 74,
    contactPersonName: 'Aditya Kurian',
    contactPhone: '+91 00000 00020',
  }),
  buildHistoricalDemoEvent({
    id: 'past-rhythm-fest-2026',
    title: 'Rhythm Fest 2026',
    organisationId: 'pravahaa-dance-club',
    category: 'Dance',
    description:
      'A vibrant campus dance showcase featuring group performances, choreography and student talent.',
    eventDate: '2026-11-06',
    startTime: '17:30:00',
    endTime: '20:30:00',
    venueId: 'amphitheatre',
    posterUrl: '/images/events/pravahaa-step-up.jpg',
    registrationType: 'team',
    minTeamSize: 4,
    maxTeamSize: 10,
    maxParticipants: 120,
    registrationCount: 96,
    contactPersonName: 'Riya Joseph',
    contactPhone: '+91 00000 00021',
  }),
  buildHistoricalDemoEvent({
    id: 'past-circuit-clash-2026',
    title: 'Circuit Clash 2026',
    organisationId: 'electronauts',
    category: 'Technical',
    description:
      'An electronics challenge where student teams demonstrated circuit-building skills and practical engineering knowledge.',
    eventDate: '2026-09-25',
    startTime: '10:00:00',
    endTime: '15:00:00',
    venueId: 'ke-lecture-hall-2',
    posterUrl: '/images/events/ieee-circuitverse.jpg',
    registrationType: 'team',
    minTeamSize: 2,
    maxTeamSize: 3,
    maxParticipants: 60,
    registrationCount: 52,
    contactPersonName: 'Gautham Krishnan',
    contactPhone: '+91 00000 00022',
  }),
  buildHistoricalDemoEvent({
    id: 'past-green-earth-drive-2026',
    title: 'Green Earth Drive 2026',
    organisationId: 'nss',
    category: 'Social Impact',
    description:
      'A campus sustainability initiative encouraging students to participate in environmental awareness and green-campus activities.',
    eventDate: '2026-08-20',
    startTime: '08:30:00',
    endTime: '12:00:00',
    venueId: 'amphitheatre',
    posterUrl: '/images/events/nss-green-campus.jpg',
    registrationType: 'individual',
    minTeamSize: 1,
    maxTeamSize: 1,
    maxParticipants: 150,
    registrationCount: 132,
    contactPersonName: 'Lakshmi Pillai',
    contactPhone: '+91 00000 00023',
  }),
  buildHistoricalDemoEvent({
    id: 'past-battle-of-brains-2026',
    title: 'Battle of Brains 2026',
    organisationId: 'quiz-club',
    category: 'Quiz',
    description:
      "An engaging general knowledge competition testing participants' awareness, teamwork and quick thinking.",
    eventDate: '2026-10-29',
    startTime: '14:30:00',
    endTime: '17:00:00',
    venueId: 'lecture-hall-5',
    posterUrl: '/images/events/quiz-club-brainbrawl.jpg',
    registrationType: 'team',
    minTeamSize: 2,
    maxTeamSize: 2,
    maxParticipants: 80,
    registrationCount: 68,
    contactPersonName: 'Nikhil Varghese',
    contactPhone: '+91 00000 00024',
  }),
  buildHistoricalDemoEvent({
    id: 'past-startup-spark-2026',
    title: 'Startup Spark 2026',
    organisationId: 'iic',
    category: 'Workshop',
    description:
      'An interactive entrepreneurship session where students explored startup ideas, innovation and business opportunities.',
    eventDate: '2026-11-19',
    startTime: '10:00:00',
    endTime: '13:00:00',
    venueId: 'gallery-hall',
    posterUrl: '/images/events/iic-start-it-up.jpg',
    registrationType: 'individual',
    minTeamSize: 1,
    maxTeamSize: 1,
    maxParticipants: 100,
    registrationCount: 84,
    contactPersonName: 'Siddharth Nair',
    contactPhone: '+91 00000 00025',
  }),
]

const INITIAL_WORKFLOW_EVENTS: EventRecord[] = [
  {
    id: 'cyberblitz-systems-sprint',
    title: 'Applied Systems & Architecture Sprint',
    description:
      'Half-day systems design teardown and team prototyping sprint hosted by Cyberblitz (CSE). Submit architecture diagrams and prototype APIs.',
    organisation_id: 'cyberblitz',
    category: 'Technical',
    poster_url:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80',
    event_date: '2027-02-26',
    start_time: '09:30:00',
    end_time: '15:30:00',
    registration_deadline: '2027-02-24T17:00:00Z',
    venue_id: 'lecture-hall-3',
    custom_venue_name: null,
    custom_venue_details: null,
    registration_method: 'internal',
    external_registration_url: null,
    registration_type: 'team',
    teamup_enabled: true,
    max_participants: 80,
    min_team_size: 2,
    max_team_size: 3,
    additional_instructions: 'Bring laptops with Git and Docker pre-installed.',
    contact_person_name: 'Nandini Nair',
    contact_phone: '+91 00000 00017',
    is_demo_contact: true,
    status: 'pending_approval',
    is_featured: false,
    created_by: 'demo-coord-cyberblitz',
    created_by_name: 'Nandini Nair',
    created_at: '2026-12-14T11:30:00Z',
    updated_at: '2026-12-14T11:30:00Z',
    organisation: {
      id: 'cyberblitz',
      slug: 'cyberblitz',
      name: 'Cyberblitz',
      type: 'Department Association',
      department: 'CSE',
    },
    venue: {
      id: 'lecture-hall-3',
      slug: 'lecture-hall-3',
      name: 'Lecture Hall 3',
      building: 'Main Building',
      venue_type: 'Classroom',
    },
    registration_count: 0,
  },
  {
    id: 'cyberblitz-cloud-draft',
    title: 'Cloud-Native Observability Workshop',
    description:
      'Draft workshop covering Prometheus, Grafana, and OpenTelemetry instrumentation for student web apps.',
    organisation_id: 'cyberblitz',
    category: 'Workshop',
    poster_url:
      'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=1200&q=80',
    event_date: '2027-03-04',
    start_time: '14:00:00',
    end_time: '16:30:00',
    registration_deadline: '2027-03-02T17:00:00Z',
    venue_id: 'ke-lecture-hall-2',
    custom_venue_name: null,
    custom_venue_details: null,
    registration_method: 'internal',
    external_registration_url: null,
    registration_type: 'individual',
    teamup_enabled: false,
    max_participants: 60,
    min_team_size: 1,
    max_team_size: 1,
    additional_instructions: null,
    contact_person_name: 'Nandini Nair',
    contact_phone: '+91 00000 00018',
    is_demo_contact: true,
    status: 'draft',
    is_featured: false,
    created_by: 'demo-coord-cyberblitz',
    created_by_name: 'Nandini Nair',
    created_at: '2026-12-15T09:15:00Z',
    updated_at: '2026-12-15T09:15:00Z',
    organisation: {
      id: 'cyberblitz',
      slug: 'cyberblitz',
      name: 'Cyberblitz',
      type: 'Department Association',
      department: 'CSE',
    },
    venue: {
      id: 'ke-lecture-hall-2',
      slug: 'ke-lecture-hall-2',
      name: 'KE Lecture Hall 2',
      building: 'KE Building',
      venue_type: 'Classroom',
    },
    registration_count: 0,
  },
  {
    id: 'iedc-founder-fireside-pending',
    title: 'Campus Founder Fireside & Idea Clinic',
    description:
      'Interactive founder Q&A and early-stage product teardown hosted by IEDC for student teams preparing startup prototypes.',
    organisation_id: 'iedc',
    category: 'Workshop',
    poster_url: null,
    event_date: '2027-03-08',
    start_time: '15:00:00',
    end_time: '17:00:00',
    registration_deadline: '2027-03-06T17:00:00Z',
    venue_id: 'gallery-hall',
    custom_venue_name: null,
    custom_venue_details: null,
    registration_method: 'internal',
    external_registration_url: null,
    registration_type: 'individual',
    teamup_enabled: false,
    max_participants: 100,
    min_team_size: 1,
    max_team_size: 1,
    additional_instructions: 'Bring a one-line problem statement if pitching.',
    contact_person_name: 'Rohan Varma',
    contact_phone: '+91 00000 00019',
    is_demo_contact: true,
    status: 'pending_approval',
    is_featured: false,
    created_by: 'demo-coord-iedc',
    created_by_name: 'Rohan Varma',
    created_at: '2026-12-15T10:30:00Z',
    updated_at: '2026-12-15T10:30:00Z',
    organisation: {
      id: 'iedc',
      slug: 'iedc',
      name: 'IEDC',
      type: 'Club / Organization',
      department: null,
    },
    venue: {
      id: 'gallery-hall',
      slug: 'gallery-hall',
      name: 'Gallery Hall',
      building: 'Hackathon / Event Venues',
      venue_type: 'Hall',
    },
    registration_count: 0,
  },
]

function buildInitialTeams(): TeamRecord[] {
  const baseTeams: TeamRecord[] = TEAMUP_PREVIEWS.map((preview, idx) => {
    const mappedEventId =
      idx === 0
        ? 'iedc-hacksus'
        : idx === 1
          ? 'cyberblitz-breachpoint-ctf'
          : 'apptronics-roborumble'
    const leaderId = idx === 0 ? 'demo-student-2' : `demo-lead-${idx}`
    const leaderName = idx === 0 ? 'Meera Nair' : preview.leadHandle
    const leaderDept = idx === 0 ? 'ECE' : 'CSE'

    return {
      id: preview.id,
      event_id: mappedEventId,
      name: preview.teamName,
      leader_id: leaderId,
      max_members: preview.maxMembers,
      preferred_skills: [...preview.lookingFor],
      description: preview.note,
      is_open: preview.currentMembers < preview.maxMembers,
      created_at: '2026-12-10T10:00:00Z',
      event: {
        id: mappedEventId,
        title: preview.eventTitle,
        event_date: '2027-01-24',
        min_team_size: 2,
        max_team_size: preview.maxMembers,
      },
      leader: {
        id: leaderId,
        full_name: leaderName,
        email: '',
        department: leaderDept,
      },
      members: Array.from({ length: preview.currentMembers }).map((_, mIdx) => ({
        id: `${preview.id}-m-${mIdx}`,
        team_id: preview.id,
        student_id: mIdx === 0 ? leaderId : `${preview.id}-member-${mIdx}`,
        member_role: mIdx === 0 ? ('leader' as const) : ('member' as const),
        joined_at: '2026-12-10T10:00:00Z',
        student: {
          id: mIdx === 0 ? leaderId : `${preview.id}-member-${mIdx}`,
          full_name:
            mIdx === 0
              ? leaderName
              : idx === 0
                ? 'Diya Krishnan'
                : idx === 1
                  ? 'Siddharth Menon'
                  : 'Devika Nair',
          email: '',
          department: mIdx === 0 ? leaderDept : 'CSE',
          semester: 'S6',
        },
      })),
      // Important: Do NOT pre-seed a join request from Aarav to Meera's Hacksus team.
      join_requests: [],
    }
  })

  // Team where the demo student (Aarav) is a regular member (accepted request)
  baseTeams.push({
    id: 'team-voltcraft',
    event_id: 'ieee-circuitverse',
    name: 'VoltCraft',
    leader_id: 'demo-lead-4',
    max_members: 3,
    preferred_skills: ['KiCad', 'Verilog', 'Embedded C'],
    description:
      'Designing a fault-tolerant sensor node & PCB prototype for the IEEE CircuitVerse hardware sprint.',
    is_open: true,
    created_at: '2026-12-08T09:30:00Z',
    event: {
      id: 'ieee-circuitverse',
      title: 'CircuitVerse – Electronics Design Challenge',
      event_date: '2027-01-19',
      min_team_size: 2,
      max_team_size: 3,
    },
    leader: {
      id: 'demo-lead-4',
      full_name: 'Neha Nair',
      email: '',
      department: 'ECE',
    },
    members: [
      {
        id: 'team-voltcraft-m-0',
        team_id: 'team-voltcraft',
        student_id: 'demo-lead-4',
        member_role: 'leader',
        joined_at: '2026-12-08T09:30:00Z',
        student: {
          id: 'demo-lead-4',
          full_name: 'Neha Nair',
          email: '',
          department: 'ECE',
          semester: 'S6',
        },
      },
      {
        id: 'team-voltcraft-m-1',
        team_id: 'team-voltcraft',
        student_id: 'demo-student-1',
        member_role: 'member',
        joined_at: '2026-12-11T16:40:00Z',
        student: {
          id: 'demo-student-1',
          full_name: 'Aarav Menon',
          email: '',
          department: 'CSE',
          semester: 'S6',
        },
      },
    ],
    join_requests: [
      {
        id: 'demo-req-out-accepted',
        team_id: 'team-voltcraft',
        student_id: 'demo-student-1',
        message: 'Can help with microcontroller firmware & schematic verification.',
        skills: ['Embedded C', 'KiCad'],
        status: 'accepted',
        created_at: '2026-12-11T10:15:00Z',
        student: {
          id: 'demo-student-1',
          full_name: 'Aarav Menon',
          email: '',
          department: 'CSE',
          semester: 'S6',
        },
      },
    ],
  })

  // Additional realistic full squad so judges also see the Team Full & rejected request states immediately.
  baseTeams.push({
    id: 'team-syntax-guild',
    event_id: 'csi-codestorm',
    name: 'Syntax Guild',
    leader_id: 'demo-lead-3',
    max_members: 2,
    preferred_skills: ['Dynamic Programming', 'Graphs', 'C++'],
    description:
      'Competing in CodeStorm algorithm tracks with fast C++ templates and graph problem prep.',
    is_open: false,
    created_at: '2026-12-09T12:00:00Z',
    event: {
      id: 'csi-codestorm',
      title: 'CodeStorm – Inter-Department Coding Contest',
      event_date: '2027-02-03',
      min_team_size: 1,
      max_team_size: 2,
    },
    leader: {
      id: 'demo-lead-3',
      full_name: 'Ananya Krishnan',
      email: '',
      department: 'CSE',
    },
    members: [
      {
        id: 'team-syntax-guild-m-0',
        team_id: 'team-syntax-guild',
        student_id: 'demo-lead-3',
        member_role: 'leader',
        joined_at: '2026-12-09T12:00:00Z',
        student: {
          id: 'demo-lead-3',
          full_name: 'Ananya Krishnan',
          email: '',
          department: 'CSE',
          semester: 'S6',
        },
      },
      {
        id: 'team-syntax-guild-m-1',
        team_id: 'team-syntax-guild',
        student_id: 'demo-member-3',
        member_role: 'member',
        joined_at: '2026-12-10T09:15:00Z',
        student: {
          id: 'demo-member-3',
          full_name: 'Vishnu Prasad',
          email: '',
          department: 'IT',
          semester: 'S6',
        },
      },
    ],
    join_requests: [
      {
        id: 'demo-req-out-rejected',
        team_id: 'team-syntax-guild',
        student_id: 'demo-student-1',
        message: 'Would love to team up for the CodeStorm algorithmic rounds.',
        skills: ['C++', 'Graphs'],
        status: 'rejected',
        created_at: '2026-12-10T08:00:00Z',
        student: {
          id: 'demo-student-1',
          full_name: 'Aarav Menon',
          email: '',
          department: 'CSE',
          semester: 'S6',
        },
      },
    ],
  })

  return baseTeams
}

// ============================================================================
// IN-MEMORY CENTRALIZED DEMO STATE
// ============================================================================
interface DemoState {
  accounts: DemoAccountCredential[]
  currentUserId: string | null
  isJudgeDemo: boolean
  organisations: OrganisationRecord[]
  venues: VenueRecord[]
  events: EventRecord[]
  approvals: EventApprovalRecord[]
  registrations: RegistrationRecord[]
  bookmarks: { event_id: string; student_id: string }[]
  teams: TeamRecord[]
  notifications: NotificationRecord[]
}

function createInitialDemoState(): DemoState {
  return {
    accounts: DEMO_ACCOUNTS.map((acct) => ({
      ...acct,
      profile: { ...acct.profile },
    })),
    currentUserId: null,
    isJudgeDemo: false,
    organisations: buildOrganisationsList(),
    venues: VENUES_LIST.map((v) => ({ ...v })),
    events: [
      ...CAMPUS_EVENTS.map((e) =>
        mapSampleToEventRecord(e, e.id === FEATURED_EVENT.id),
      ),
      ...INITIAL_HISTORICAL_EVENTS.map((ev) => ({ ...ev })),
      ...INITIAL_WORKFLOW_EVENTS.map((ev) => ({ ...ev })),
    ],
    approvals: [
      {
        id: 'demo-approval-1',
        event_id: 'cyberblitz-breachpoint-ctf',
        reviewer_id: 'demo-faculty-cyberblitz',
        decision: 'approved',
        feedback: 'Venue capacity and team rules verified.',
        created_at: '2026-12-05T15:00:00Z',
        reviewer: {
          id: 'demo-faculty-cyberblitz',
          full_name: 'Dr. Rajeshwari Menon',
          email: 'faculty.cse@rset.edu.in',
        },
      },
      {
        id: 'demo-approval-2',
        event_id: 'iedc-hacksus',
        reviewer_id: 'demo-faculty-iedc',
        decision: 'approved',
        feedback: '42-hour Gallery Hall schedule and mentor plan approved.',
        created_at: '2026-12-06T11:20:00Z',
        reviewer: {
          id: 'demo-faculty-iedc',
          full_name: 'Prof. Meera Thomas',
          email: 'faculty.iedc@rset.edu.in',
        },
      },
    ],
    registrations: [
      {
        id: 'demo-reg-1',
        event_id: 'csi-codestorm',
        student_id: 'demo-student-1',
        team_id: null,
        status: 'registered',
        created_at: '2026-12-11T09:30:00Z',
        updated_at: '2026-12-11T09:30:00Z',
        student: {
          id: 'demo-student-1',
          full_name: 'Aarav Menon',
          email: 'aarav.student@rset.edu.in',
          department: 'CSE',
          semester: 'S6',
        },
      },
    ],
    bookmarks: [
      { event_id: 'cyberblitz-breachpoint-ctf', student_id: 'demo-student-1' },
    ],
    teams: buildInitialTeams(),
    notifications: [
      {
        id: 'notif-demo-1',
        recipient_id: 'demo-student-1',
        type: 'registration_confirmed',
        title: 'Registration confirmed',
        body: 'You are registered for CodeStorm – Inter-Department Coding Contest.',
        link: '/events/csi-codestorm',
        is_read: false,
        created_at: '2026-12-11T09:31:00Z',
      },
      {
        id: 'notif-demo-3',
        recipient_id: 'demo-faculty-cyberblitz',
        type: 'pending_approval',
        title: 'Event awaiting faculty review',
        body: 'Nandini Nair submitted "Applied Systems & Architecture Sprint" for approval.',
        link: '/faculty/pending',
        is_read: false,
        created_at: '2026-12-14T11:31:00Z',
      },
      {
        id: 'notif-demo-4',
        recipient_id: 'demo-faculty-iedc',
        type: 'pending_approval',
        title: 'Event awaiting faculty review',
        body: 'Rohan Varma submitted "Campus Founder Fireside & Idea Clinic" for approval.',
        link: '/faculty/pending',
        is_read: false,
        created_at: '2026-12-15T10:35:00Z',
      },
    ],
  }
}

let state: DemoState = createInitialDemoState()

const listeners = new Set<() => void>()

function emitChange() {
  for (const listener of listeners) {
    listener()
  }
}

export function subscribeDemoStore(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function addNotification(params: {
  recipientId: string
  type: string
  title: string
  body: string
  link: string | null
}) {
  state.notifications = [
    {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      recipient_id: params.recipientId,
      type: params.type,
      title: params.title,
      body: params.body,
      link: params.link,
      is_read: false,
      created_at: new Date().toISOString(),
    },
    ...state.notifications,
  ]
}

// ============================================================================
// AUTH & PROFILE OPERATIONS
// ============================================================================
export function getDemoSession(): {
  profile: Profile | null
  assignedOrganisation: OrganisationRecord | null
} {
  if (!state.currentUserId) {
    return { profile: null, assignedOrganisation: null }
  }
  const account = state.accounts.find(
    (a) => a.profile.id === state.currentUserId,
  )
  if (!account) return { profile: null, assignedOrganisation: null }
  const org = account.assignedOrganisationId
    ? state.organisations.find((o) => o.id === account.assignedOrganisationId) ??
      null
    : null
  return { profile: account.profile, assignedOrganisation: org }
}

function formatRoleLabel(role: Profile['role']): string {
  if (role === 'coordinator') return 'Coordinator'
  if (role === 'faculty') return 'Faculty'
  return 'Student'
}

export interface JudgeDemoAccountInfo {
  email: string
  role: Profile['role']
  label: string
  fullName: string
  department: string | null
  organisationId?: string
  organisationName?: string
}

export function getJudgeDemoAccounts(): JudgeDemoAccountInfo[] {
  return DEMO_ACCOUNTS.map((acct) => ({
    email: acct.email,
    role: acct.role,
    label: acct.label,
    fullName: acct.profile.full_name,
    department: acct.profile.department,
    organisationId: acct.assignedOrganisationId,
    organisationName: acct.organisationName,
  }))
}

export function isJudgeDemoActive(): boolean {
  return state.isJudgeDemo && state.currentUserId !== null
}

export function demoSignIn(
  email: string,
  password: string,
  intendedRole?: Profile['role'],
): Profile {
  const normalized = email.trim().toLowerCase()
  const account = state.accounts.find(
    (a) => a.email.toLowerCase() === normalized,
  )
  if (!account || account.password !== password) {
    throw new Error('Invalid college email or password. Please check your credentials.')
  }
  if (intendedRole && account.profile.role !== intendedRole) {
    throw new Error(
      `This account is assigned as ${formatRoleLabel(account.profile.role)}. Please select "${formatRoleLabel(account.profile.role)}" above to sign in.`,
    )
  }
  state.currentUserId = account.profile.id
  state.isJudgeDemo = false
  emitChange()
  return account.profile
}

export function enterJudgeDemoAccount(accountEmail: string): Profile {
  const normalized = accountEmail.trim().toLowerCase()
  const account = DEMO_ACCOUNTS.find(
    (a) => a.email.toLowerCase() === normalized,
  )
  if (!account) {
    throw new Error('Demo account not found.')
  }
  // Reuse the internal credential check so role enforcement stays unified.
  const signedInProfile = demoSignIn(
    account.email,
    account.password,
    account.role,
  )
  state.isJudgeDemo = true
  emitChange()
  return signedInProfile
}

export function demoStudentSignUp(params: {
  email: string
  password: string
  fullName: string
  studentIdCode?: string
  department?: string
  semester?: string
}): Profile {
  const normalized = params.email.trim().toLowerCase()
  if (state.accounts.some((a) => a.email.toLowerCase() === normalized)) {
    throw new Error('An account with this email already exists.')
  }
  const id = `demo-student-${Date.now()}`
  const now = new Date().toISOString()
  const newProfile: Profile = {
    id,
    email: params.email.trim(),
    full_name: params.fullName.trim(),
    student_id_code: params.studentIdCode?.trim() || 'RSET24NEW',
    role: 'student',
    department: params.department?.trim() || null,
    semester: params.semester?.trim() || null,
    avatar_url: null,
    created_at: now,
    updated_at: now,
  }
  state.accounts.push({
    email: newProfile.email,
    password: params.password,
    role: 'student',
    label: 'Student',
    profile: newProfile,
  })
  state.currentUserId = id
  state.isJudgeDemo = false
  emitChange()
  return newProfile
}

export function demoSignOut(): void {
  state.currentUserId = null
  state.isJudgeDemo = false
  emitChange()
}

export function resetDemoStore(): void {
  const wasJudgeDemo = state.isJudgeDemo
  const previousUserId = state.currentUserId
  state = createInitialDemoState()
  if (
    wasJudgeDemo &&
    previousUserId &&
    state.accounts.some((a) => a.profile.id === previousUserId)
  ) {
    state.isJudgeDemo = true
    state.currentUserId = previousUserId
  }
  emitChange()
}

export function demoUpdateProfile(
  userId: string,
  updates: {
    full_name: string
    student_id_code?: string | null
    department: string | null
    semester: string | null
  },
): Profile {
  const account = state.accounts.find((a) => a.profile.id === userId)
  if (!account) throw new Error('Account not found.')
  account.profile = {
    ...account.profile,
    full_name: updates.full_name.trim(),
    student_id_code:
      updates.student_id_code !== undefined
        ? updates.student_id_code?.trim() || null
        : account.profile.student_id_code,
    department: updates.department?.trim() || null,
    semester: updates.semester?.trim() || null,
    updated_at: new Date().toISOString(),
  }
  emitChange()
  return account.profile
}

// ============================================================================
// ORGANISATIONS & VENUES
// ============================================================================
export function getDemoOrganisations(): OrganisationRecord[] {
  return state.organisations
}

export function getDemoVenues(): VenueRecord[] {
  return state.venues
}

export function checkDemoVenueConflicts(params: {
  venueId: string
  eventDate: string
  startTime: string
  endTime: string
  excludeEventId?: string
}) {
  return state.events
    .filter((ev) => {
      if (params.excludeEventId && ev.id === params.excludeEventId) return false
      if (ev.venue_id !== params.venueId) return false
      if (ev.event_date !== params.eventDate) return false
      if (ev.status === 'rejected' || ev.status === 'cancelled') return false
      return (
        params.startTime < ev.end_time.slice(0, 5) &&
        params.endTime > ev.start_time.slice(0, 5)
      )
    })
    .map((ev) => ({
      id: ev.id,
      title: ev.title,
      start_time: ev.start_time,
      end_time: ev.end_time,
    }))
}

// ============================================================================
// EVENTS, APPROVALS & REGISTRATIONS
// ============================================================================
function resolveEventOrganisation(
  organisationId: string | null | undefined,
  existing?: EventRecord['organisation'],
): EventRecord['organisation'] {
  const centralized = getOrganizationById(organisationId)
  if (centralized) {
    return {
      id: centralized.id,
      slug: centralized.id,
      name: centralized.name,
      type: centralized.type,
      department: centralized.department,
    }
  }
  const fromState = organisationId
    ? state.organisations.find(
        (o) => o.id === organisationId || o.slug === organisationId,
      )
    : undefined
  if (fromState) {
    return {
      id: fromState.id,
      slug: fromState.slug,
      name: fromState.name,
      type: fromState.type,
      department: fromState.department,
    }
  }
  return existing
}

function enrichEvent(ev: EventRecord): EventRecord {
  const regCount = state.registrations.filter(
    (r) => r.event_id === ev.id && r.status === 'registered',
  ).length
  return {
    ...ev,
    organisation: resolveEventOrganisation(ev.organisation_id, ev.organisation),
    registration_count: ev.is_historical_demo
      ? (ev.registration_count ?? regCount) + regCount
      : regCount,
  }
}

export function getDemoPublishedEvents(): EventRecord[] {
  return state.events
    .filter((e) => e.status === 'published' || e.status === 'approved')
    .map(enrichEvent)
}

export function getDemoEventById(id: string): EventRecord | null {
  const found = state.events.find((e) => e.id === id)
  if (!found) return null
  if (found.status !== 'approved' && found.status !== 'published') {
    const current = state.accounts.find(
      (a) => a.profile.id === state.currentUserId,
    )
    const isAuthorizedOrgReviewerOrCreator =
      Boolean(current) &&
      (found.created_by === current!.profile.id ||
        ((current!.role === 'coordinator' || current!.role === 'faculty') &&
          current!.assignedOrganisationId === found.organisation_id))
    if (!isAuthorizedOrgReviewerOrCreator) {
      return null
    }
  }
  return enrichEvent(found)
}

export function getDemoOrganisationEvents(orgId: string): EventRecord[] {
  return state.events
    .filter((e) => e.organisation_id === orgId)
    .map(enrichEvent)
}

export function getDemoEventApprovals(
  eventId?: string,
): (EventApprovalRecord & { event_title?: string; coordinator_name?: string })[] {
  return state.approvals
    .filter((a) => (!eventId ? true : a.event_id === eventId))
    .map((a) => {
      const ev = state.events.find((e) => e.id === a.event_id)
      return {
        ...a,
        event_title: ev?.title,
        coordinator_name: ev?.created_by_name,
      }
    })
}

export interface DemoEventPayload {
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
  registration_method: RegistrationMethod
  external_registration_url: string | null
  registration_type: RegistrationType
  teamup_enabled: boolean
  max_participants: number
  min_team_size: number
  max_team_size: number
  additional_instructions: string | null
  contact_person_name: string
  contact_phone: string
  is_demo_contact?: boolean
  status: Extract<EventStatus, 'draft' | 'pending_approval'>
}

export function createDemoEvent(
  payload: DemoEventPayload,
  createdBy: string,
): EventRecord {
  if (!payload.contact_person_name?.trim()) {
    throw new Error('Event contact person name is required.')
  }
  const phoneValidation = validateIndianPhone(payload.contact_phone ?? '')
  if (!phoneValidation.valid) {
    throw new Error(phoneValidation.error)
  }
  if (payload.venue_id) {
    const conflicts = checkDemoVenueConflicts({
      venueId: payload.venue_id,
      eventDate: payload.event_date,
      startTime: payload.start_time.slice(0, 5),
      endTime: payload.end_time.slice(0, 5),
    })
    if (conflicts.length > 0) {
      throw new Error(
        `Venue booking conflict with "${conflicts[0].title}" on ${payload.event_date}.`,
      )
    }
  }

  const canonicalOrg = getOrganizationById(payload.organisation_id)
  const org = canonicalOrg
    ? state.organisations.find((o) => o.id === canonicalOrg.id)
    : undefined
  if (!org) {
    throw new Error('Please select a valid organization from the official directory.')
  }
  const venue = payload.venue_id
    ? state.venues.find((v) => v.id === payload.venue_id) ?? null
    : null
  const creator = state.accounts.find((a) => a.profile.id === createdBy)?.profile
  const now = new Date().toISOString()

  const newEvent: EventRecord = {
    id: `evt-${Date.now()}`,
    title: payload.title,
    description: payload.description,
    organisation_id: payload.organisation_id,
    category: payload.category,
    poster_url: payload.poster_url,
    event_date: payload.event_date,
    start_time: payload.start_time.length === 5 ? `${payload.start_time}:00` : payload.start_time,
    end_time: payload.end_time.length === 5 ? `${payload.end_time}:00` : payload.end_time,
    registration_deadline: payload.registration_deadline,
    venue_id: payload.venue_id,
    custom_venue_name: payload.custom_venue_name,
    custom_venue_details: payload.custom_venue_details,
    registration_method: payload.registration_method,
    external_registration_url: payload.external_registration_url,
    registration_type: payload.registration_type,
    teamup_enabled: payload.teamup_enabled,
    max_participants: payload.max_participants,
    min_team_size: payload.min_team_size,
    max_team_size: payload.max_team_size,
    additional_instructions: payload.additional_instructions,
    contact_person_name: payload.contact_person_name.trim(),
    contact_phone: phoneValidation.formatted,
    is_demo_contact: Boolean(payload.is_demo_contact),
    status: payload.status,
    is_featured: false,
    created_by: createdBy,
    created_by_name: creator?.full_name ?? 'Coordinator',
    created_at: now,
    updated_at: now,
    organisation: org
      ? {
          id: org.id,
          slug: org.slug,
          name: org.name,
          type: org.type,
          department: org.department,
        }
      : undefined,
    venue: venue
      ? {
          id: venue.id,
          slug: venue.slug,
          name: venue.name,
          building: venue.building,
          venue_type: venue.venue_type,
        }
      : null,
    registration_count: 0,
  }

  state.events = [newEvent, ...state.events]

  if (payload.status === 'pending_approval') {
    const faculty = state.accounts.find(
      (a) =>
        a.role === 'faculty' &&
        a.assignedOrganisationId === payload.organisation_id,
    )
    if (faculty) {
      addNotification({
        recipientId: faculty.profile.id,
        type: 'pending_approval',
        title: 'New event pending approval',
        body: `${creator?.full_name ?? 'Coordinator'} submitted "${newEvent.title}" for review.`,
        link: '/faculty/pending',
      })
    }
  }

  emitChange()
  return newEvent
}

export function updateDemoEvent(
  eventId: string,
  payload: Partial<Omit<DemoEventPayload, 'status'>> & { status?: EventStatus },
): EventRecord {
  const idx = state.events.findIndex((e) => e.id === eventId)
  if (idx === -1) throw new Error('Event not found.')
  const current = state.events[idx]

  const nextVenueId =
    payload.venue_id !== undefined ? payload.venue_id : current.venue_id
  const nextDate = payload.event_date ?? current.event_date
  const nextStart = payload.start_time ?? current.start_time
  const nextEnd = payload.end_time ?? current.end_time

  if (
    nextVenueId &&
    payload.status !== 'rejected' &&
    payload.status !== 'cancelled'
  ) {
    const conflicts = checkDemoVenueConflicts({
      venueId: nextVenueId,
      eventDate: nextDate,
      startTime: nextStart.slice(0, 5),
      endTime: nextEnd.slice(0, 5),
      excludeEventId: eventId,
    })
    if (conflicts.length > 0) {
      throw new Error(
        `Venue booking conflict with "${conflicts[0].title}" on ${nextDate}.`,
      )
    }
  }

  const venue = nextVenueId
    ? state.venues.find((v) => v.id === nextVenueId) ?? null
    : null

  const nextOrgId = payload.organisation_id ?? current.organisation_id
  if (
    payload.organisation_id !== undefined &&
    !getOrganizationById(payload.organisation_id)
  ) {
    throw new Error('Please select a valid organization from the official directory.')
  }

  let nextContactName = current.contact_person_name ?? null
  if (payload.contact_person_name !== undefined) {
    if (!payload.contact_person_name.trim()) {
      throw new Error('Event contact person name is required.')
    }
    nextContactName = payload.contact_person_name.trim()
  }

  let nextContactPhone = current.contact_phone ?? null
  let nextIsDemoContact = current.is_demo_contact
  if (payload.contact_phone !== undefined) {
    const phoneValidation = validateIndianPhone(payload.contact_phone)
    if (!phoneValidation.valid) {
      throw new Error(phoneValidation.error)
    }
    nextContactPhone = phoneValidation.formatted
    nextIsDemoContact = Boolean(payload.is_demo_contact)
  }

  const updated: EventRecord = {
    ...current,
    ...payload,
    contact_person_name: nextContactName,
    contact_phone: nextContactPhone,
    is_demo_contact: nextIsDemoContact,
    organisation: resolveEventOrganisation(
      nextOrgId,
      payload.organisation_id !== undefined ? undefined : current.organisation,
    ),
    venue: venue
      ? {
          id: venue.id,
          slug: venue.slug,
          name: venue.name,
          building: venue.building,
          venue_type: venue.venue_type,
        }
      : null,
    updated_at: new Date().toISOString(),
  }

  state.events[idx] = updated

  if (payload.status === 'pending_approval') {
    const faculty = state.accounts.find(
      (a) =>
        a.role === 'faculty' &&
        a.assignedOrganisationId === updated.organisation_id,
    )
    if (faculty) {
      addNotification({
        recipientId: faculty.profile.id,
        type: 'pending_approval',
        title: 'Event submitted for approval',
        body: `"${updated.title}" was submitted for faculty review.`,
        link: '/faculty/pending',
      })
    }
  }

  emitChange()
  return enrichEvent(updated)
}

export function reviewDemoEventSubmission(
  eventId: string,
  reviewerId: string,
  decision: 'approved' | 'changes_requested' | 'rejected',
  feedback?: string,
): EventRecord {
  const idx = state.events.findIndex((e) => e.id === eventId)
  if (idx === -1) throw new Error('Event not found.')
  const ev = state.events[idx]

  const facultyAccount = state.accounts.find((a) => a.profile.id === reviewerId)
  if (
    !facultyAccount ||
    facultyAccount.role !== 'faculty' ||
    facultyAccount.assignedOrganisationId !== ev.organisation_id
  ) {
    throw new Error(
      'Only the assigned faculty member for this organisation can review this submission.',
    )
  }

  if (
    (decision === 'changes_requested' || decision === 'rejected') &&
    !feedback?.trim()
  ) {
    throw new Error(
      'Feedback is required when requesting changes or rejecting an event.',
    )
  }

  const nextStatus: EventStatus =
    decision === 'approved'
      ? 'published'
      : decision === 'changes_requested'
        ? 'changes_requested'
        : 'rejected'

  const updated: EventRecord = {
    ...ev,
    status: nextStatus,
    updated_at: new Date().toISOString(),
  }
  state.events[idx] = updated

  state.approvals = [
    {
      id: `appr-${Date.now()}`,
      event_id: eventId,
      reviewer_id: reviewerId,
      decision,
      feedback: feedback?.trim() || null,
      created_at: new Date().toISOString(),
      reviewer: {
        id: facultyAccount.profile.id,
        full_name: facultyAccount.profile.full_name,
        email: facultyAccount.profile.email,
      },
    },
    ...state.approvals,
  ]

  const titleMap = {
    approved: 'Event approved & published',
    changes_requested: 'Faculty requested event changes',
    rejected: 'Event submission rejected',
  }

  addNotification({
    recipientId: ev.created_by,
    type: `faculty_${decision}`,
    title: titleMap[decision],
    body:
      feedback?.trim() ||
      `"${ev.title}" has been approved and is now live in Discover Events.`,
    link: '/coordinator/events',
  })

  emitChange()
  return enrichEvent(updated)
}

export function registerDemoForEvent(
  eventId: string,
  studentId: string,
  teamId?: string | null,
): RegistrationRecord {
  const ev = state.events.find((e) => e.id === eventId)
  if (!ev) throw new Error('Event not found.')
  if (ev.status !== 'published' && ev.status !== 'approved') {
    throw new Error('Registration is only available for approved events.')
  }
  const today = new Date().toISOString().slice(0, 10)
  if (ev.is_historical_demo || ev.event_date < today) {
    throw new Error(
      'Registration is closed because this event has already been completed.',
    )
  }

  const existing = state.registrations.find(
    (r) =>
      r.event_id === eventId &&
      r.student_id === studentId &&
      r.status === 'registered',
  )
  if (existing) {
    throw new Error('You are already registered for this event.')
  }

  const student = state.accounts.find((a) => a.profile.id === studentId)?.profile
  const now = new Date().toISOString()
  const reg: RegistrationRecord = {
    id: `reg-${Date.now()}`,
    event_id: eventId,
    student_id: studentId,
    team_id: teamId ?? null,
    status: 'registered',
    created_at: now,
    updated_at: now,
    student: student
      ? {
          id: student.id,
          full_name: student.full_name,
          email: student.email,
          department: student.department,
          semester: student.semester,
        }
      : undefined,
  }
  state.registrations = [reg, ...state.registrations]

  addNotification({
    recipientId: studentId,
    type: 'registration_confirmed',
    title: 'Registration confirmed',
    body: `You are registered for ${ev.title}.`,
    link: `/events/${ev.id}`,
  })

  emitChange()
  return reg
}

export function cancelDemoRegistration(registrationId: string): void {
  const idx = state.registrations.findIndex((r) => r.id === registrationId)
  if (idx === -1) return
  state.registrations[idx] = {
    ...state.registrations[idx],
    status: 'cancelled',
    updated_at: new Date().toISOString(),
  }
  emitChange()
}

export function getDemoMyRegistrations(
  studentId: string,
): RegistrationRecord[] {
  return state.registrations
    .filter((r) => r.student_id === studentId)
    .map((r) => ({
      ...r,
      event: getDemoEventById(r.event_id) ?? undefined,
    }))
}

export function getDemoEventRegistrations(
  eventId: string,
): RegistrationRecord[] {
  return state.registrations.filter(
    (r) => r.event_id === eventId && r.status === 'registered',
  )
}

export function getDemoBookmarkIds(studentId: string): string[] {
  return state.bookmarks
    .filter((b) => b.student_id === studentId)
    .map((b) => b.event_id)
}

export function toggleDemoBookmark(
  eventId: string,
  studentId: string,
): boolean {
  const idx = state.bookmarks.findIndex(
    (b) => b.event_id === eventId && b.student_id === studentId,
  )
  if (idx !== -1) {
    state.bookmarks.splice(idx, 1)
    emitChange()
    return false
  }
  state.bookmarks.push({ event_id: eventId, student_id: studentId })
  emitChange()
  return true
}

// ============================================================================
// TEAMUP OPERATIONS (Privacy-preserving: no personal emails/phones exposed)
// ============================================================================
export function getDemoTeams(eventId?: string): TeamRecord[] {
  return eventId
    ? state.teams.filter((t) => t.event_id === eventId)
    : state.teams
}

export function createDemoTeam(params: {
  eventId: string
  name: string
  leaderId: string
  maxMembers: number
  preferredSkills: string[]
  description: string
  isOpen?: boolean
}): TeamRecord {
  if (!params.name.trim()) {
    throw new Error('Please enter a team name.')
  }
  const ev = state.events.find((e) => e.id === params.eventId)
  if (!ev) throw new Error('Selected event not found.')
  if (!ev.teamup_enabled && ev.registration_type !== 'team') {
    throw new Error('TeamUp is not enabled for the selected event.')
  }
  const today = new Date().toISOString().slice(0, 10)
  if (ev.is_historical_demo || ev.event_date < today) {
    throw new Error('Cannot create a team for a completed event.')
  }
  const leader = state.accounts.find((a) => a.profile.id === params.leaderId)?.profile
  if (!leader) throw new Error('User not found.')
  if (leader.role !== 'student') {
    throw new Error('Only student accounts can create TeamUp squads.')
  }

  const minAllowed = Math.max(2, ev.min_team_size || 2)
  const maxAllowed = Math.max(minAllowed, ev.max_team_size || 12)
  if (
    !Number.isFinite(params.maxMembers) ||
    params.maxMembers < minAllowed ||
    params.maxMembers > maxAllowed
  ) {
    throw new Error(
      `Team size must be between ${minAllowed} and ${maxAllowed} members for this event.`,
    )
  }

  const alreadyInEventTeam = state.teams.some(
    (t) =>
      t.event_id === params.eventId &&
      (t.members ?? []).some((m) => m.student_id === params.leaderId),
  )
  if (alreadyInEventTeam) {
    throw new Error('You are already part of a team for this event.')
  }

  const now = new Date().toISOString()
  const teamId = `team-${Date.now()}`
  const newTeam: TeamRecord = {
    id: teamId,
    event_id: params.eventId,
    name: params.name.trim(),
    leader_id: params.leaderId,
    max_members: params.maxMembers,
    preferred_skills: params.preferredSkills,
    description: params.description.trim(),
    is_open: params.isOpen ?? true,
    created_at: now,
    event: {
      id: ev.id,
      title: ev.title,
      event_date: ev.event_date,
      min_team_size: ev.min_team_size,
      max_team_size: ev.max_team_size,
    },
    leader: {
      id: leader.id,
      full_name: leader.full_name,
      email: '',
      department: leader.department,
    },
    members: [
      {
        id: `tm-${Date.now()}`,
        team_id: teamId,
        student_id: leader.id,
        member_role: 'leader',
        joined_at: now,
        student: {
          id: leader.id,
          full_name: leader.full_name,
          email: '',
          department: leader.department,
          semester: leader.semester,
        },
      },
    ],
    join_requests: [],
  }

  state.teams = [newTeam, ...state.teams]
  emitChange()
  return newTeam
}

export function updateDemoTeam(params: {
  teamId: string
  leaderId: string
  name: string
  description: string
  preferredSkills: string[]
  maxMembers: number
  isOpen: boolean
}): TeamRecord {
  const team = state.teams.find((t) => t.id === params.teamId)
  if (!team) throw new Error('Team not found.')
  if (team.leader_id !== params.leaderId) {
    throw new Error('Only the team leader can edit squad details.')
  }
  if (!params.name.trim()) {
    throw new Error('Please enter a team name.')
  }

  const membersCount = (team.members ?? []).length
  if (params.maxMembers < membersCount) {
    throw new Error(
      `Team size cannot be smaller than current membership (${membersCount}).`,
    )
  }

  const ev = state.events.find((e) => e.id === team.event_id)
  const minAllowed = Math.max(2, ev?.min_team_size ?? 2)
  const maxAllowed = Math.max(minAllowed, ev?.max_team_size ?? 12)
  if (
    !Number.isFinite(params.maxMembers) ||
    params.maxMembers < minAllowed ||
    params.maxMembers > maxAllowed
  ) {
    throw new Error(
      `Team size must be between ${minAllowed} and ${maxAllowed} members.`,
    )
  }

  team.name = params.name.trim()
  team.description = params.description.trim()
  team.preferred_skills = params.preferredSkills
  team.max_members = params.maxMembers
  team.is_open = membersCount >= params.maxMembers ? false : params.isOpen

  emitChange()
  return team
}

export function requestDemoJoinTeam(params: {
  teamId: string
  studentId: string
  message: string
  skills: string[]
}): TeamJoinRequestRecord {
  const team = state.teams.find((t) => t.id === params.teamId)
  if (!team) throw new Error('Team not found.')
  if (!team.is_open || (team.members?.length ?? 0) >= team.max_members) {
    throw new Error('Recruitment for this team is closed.')
  }
  const student = state.accounts.find((a) => a.profile.id === params.studentId)?.profile
  if (student && student.role !== 'student') {
    throw new Error('Only student accounts can request to join TeamUp squads.')
  }
  const alreadyMemberInEvent = state.teams.some(
    (t) =>
      t.event_id === team.event_id &&
      (t.members ?? []).some((m) => m.student_id === params.studentId),
  )
  if (alreadyMemberInEvent) {
    throw new Error('You are already a member of a team for this event.')
  }
  if ((team.join_requests ?? []).some((r) => r.student_id === params.studentId)) {
    throw new Error('You have already sent a join request to this team.')
  }

  const req: TeamJoinRequestRecord = {
    id: `req-${Date.now()}`,
    team_id: params.teamId,
    student_id: params.studentId,
    message: params.message.trim(),
    skills: params.skills,
    status: 'pending',
    created_at: new Date().toISOString(),
    student: student
      ? {
          id: student.id,
          full_name: student.full_name,
          email: '',
          department: student.department,
          semester: student.semester,
        }
      : undefined,
  }

  team.join_requests = [...(team.join_requests ?? []), req]

  addNotification({
    recipientId: team.leader_id,
    type: 'team_join_request',
    title: 'New TeamUp join request',
    body: `${student?.full_name ?? 'A student'} requested to join ${team.name}.`,
    link: '/teamup?tab=requests',
  })

  emitChange()
  return req
}

export function respondDemoJoinRequest(
  requestId: string,
  decision: 'accepted' | 'rejected',
): void {
  for (const team of state.teams) {
    const req = (team.join_requests ?? []).find((r) => r.id === requestId)
    if (!req) continue
    if (req.status !== 'pending') {
      throw new Error('This request has already been processed.')
    }
    if (decision === 'accepted') {
      const members = team.members ?? []
      if (members.length >= team.max_members) {
        throw new Error('This team is already full.')
      }
      const inAnotherEventTeam = state.teams.some(
        (t) =>
          t.event_id === team.event_id &&
          (t.members ?? []).some((m) => m.student_id === req.student_id),
      )
      if (inAnotherEventTeam) {
        throw new Error('This student is already a member of a team for this event.')
      }
      team.members = [
        ...members,
        {
          id: `tm-${Date.now()}`,
          team_id: team.id,
          student_id: req.student_id,
          member_role: 'member',
          joined_at: new Date().toISOString(),
          student: req.student,
        },
      ]
      if (team.members.length >= team.max_members) {
        team.is_open = false
      }
    }
    req.status = decision

    addNotification({
      recipientId: req.student_id,
      type: `team_request_${decision}`,
      title:
        decision === 'accepted'
          ? 'Team join request accepted'
          : 'Team join request declined',
      body: `Your request to join ${team.name} was ${decision}.`,
      link: '/teamup?tab=requests',
    })
    emitChange()
    return
  }
  throw new Error('Join request not found.')
}

export function removeDemoTeamMember(
  teamId: string,
  leaderId: string,
  memberStudentId: string,
): void {
  const team = state.teams.find((t) => t.id === teamId)
  if (!team) throw new Error('Team not found.')
  if (team.leader_id !== leaderId) {
    throw new Error('Only the team leader can manage squad membership.')
  }
  if (memberStudentId === team.leader_id) {
    throw new Error('Team leader cannot be removed from their own squad.')
  }
  const existed = (team.members ?? []).some(
    (m) => m.student_id === memberStudentId,
  )
  if (!existed) return
  team.members = (team.members ?? []).filter(
    (m) => m.student_id !== memberStudentId,
  )
  if (team.members.length < team.max_members) {
    team.is_open = true
  }
  addNotification({
    recipientId: memberStudentId,
    type: 'team_member_removed',
    title: 'Squad membership updated',
    body: `You were removed from ${team.name} by the team leader.`,
    link: '/teamup',
  })
  emitChange()
}

export function leaveDemoTeam(teamId: string, studentId: string): void {
  const team = state.teams.find((t) => t.id === teamId)
  if (!team) return
  if (team.leader_id === studentId) {
    throw new Error(
      'Team leaders cannot leave their own squad. Manage membership or close recruitment instead.',
    )
  }
  team.members = (team.members ?? []).filter((m) => m.student_id !== studentId)
  if (team.members.length < team.max_members) {
    team.is_open = true
  }
  emitChange()
}

export function closeDemoTeamRecruitment(teamId: string): void {
  const team = state.teams.find((t) => t.id === teamId)
  if (!team) return
  team.is_open = false
  emitChange()
}

// ============================================================================
// NOTIFICATIONS
// ============================================================================
export function getDemoNotifications(userId: string): NotificationRecord[] {
  return state.notifications.filter((n) => n.recipient_id === userId)
}

export function markDemoNotificationRead(id: string): void {
  state.notifications = state.notifications.map((n) =>
    n.id === id ? { ...n, is_read: true } : n,
  )
  emitChange()
}

export function markAllDemoNotificationsRead(userId: string): void {
  state.notifications = state.notifications.map((n) =>
    n.recipient_id === userId ? { ...n, is_read: true } : n,
  )
  emitChange()
}
