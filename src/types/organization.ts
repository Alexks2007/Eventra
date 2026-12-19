export type OrganizationType = 'Club / Organization' | 'Department Association'

export type OrganizationStatus = 'active' | 'inactive'

export interface OrganizationAssignee {
  id: string
  name: string
  email?: string
  roleTitle?: string
  phone?: string | null
  isDemoPhone?: boolean
}

export interface Organization {
  id: string
  name: string
  type: OrganizationType
  department: string | null
  assignedFaculty: OrganizationAssignee | null
  assignedCoordinators: OrganizationAssignee[]
  status: OrganizationStatus
}

/**
 * Row shape designed for future Supabase table mapping (`organizations`).
 */
export interface OrganizationRow {
  id: string
  name: string
  type: OrganizationType
  department: string | null
  assigned_faculty: OrganizationAssignee | null
  assigned_coordinators: OrganizationAssignee[]
  status: OrganizationStatus
}
