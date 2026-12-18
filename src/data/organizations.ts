import type {
  Organization,
  OrganizationAssignee,
  OrganizationRow,
  OrganizationType,
} from '../types/organization'

export const ORGANIZATION_TYPES: ('All' | OrganizationType)[] = [
  'All',
  'Club / Organization',
  'Department Association',
]

export const ORGANIZATIONS: Organization[] = [
  {
    id: 'ieee',
    name: 'IEEE',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'iedc',
    name: 'IEDC',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'iic',
    name: 'IIC',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'cyberblitz',
    name: 'Cyberblitz',
    type: 'Department Association',
    department: 'CSE',
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'electronauts',
    name: 'Electronauts',
    type: 'Department Association',
    department: 'ECE',
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'nss',
    name: 'NSS',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'csi',
    name: 'CSI',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'acm',
    name: 'ACM',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'debate-club',
    name: 'Debate Club',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'articon',
    name: 'Articon',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'quiz-club',
    name: 'Quiz Club',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'malhaar-music-club',
    name: 'Malhaar Music Club',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'pravahaa-dance-club',
    name: 'Pravahaa Dance Club',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'apptronics',
    name: 'Apptronics',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'i-trax',
    name: 'I-Trax',
    type: 'Department Association',
    department: 'IT',
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
  {
    id: 'eluxtra',
    name: 'Eluxtra',
    type: 'Department Association',
    department: 'EEE',
    assignedFaculty: null,
    assignedCoordinators: [],
    status: 'active',
  },
]

const ORGANIZATION_BY_ID = new Map(
  ORGANIZATIONS.map((org) => [org.id.toLowerCase(), org]),
)

export function getOrganizationById(
  organizationId?: string | null,
): Organization | null {
  if (!organizationId) return null
  return ORGANIZATION_BY_ID.get(organizationId.trim().toLowerCase()) ?? null
}

/**
 * Maps a Supabase `organizations` table row into the UI domain model.
 */
export function mapOrganizationRow(row: OrganizationRow): Organization {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    department: row.department,
    assignedFaculty: row.assigned_faculty,
    assignedCoordinators: row.assigned_coordinators ?? [],
    status: row.status,
  }
}

/**
 * Helper to produce an updated Organization record with configured leadership assignments.
 */
export function withOrganizationAssignments(
  organization: Organization,
  assignments: {
    assignedFaculty?: OrganizationAssignee | null
    assignedCoordinators?: OrganizationAssignee[]
  },
): Organization {
  return {
    ...organization,
    assignedFaculty:
      assignments.assignedFaculty !== undefined
        ? assignments.assignedFaculty
        : organization.assignedFaculty,
    assignedCoordinators:
      assignments.assignedCoordinators !== undefined
        ? assignments.assignedCoordinators
        : organization.assignedCoordinators,
  }
}
