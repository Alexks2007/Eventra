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
    assignedFaculty: {
      id: 'fac-ieee',
      name: 'Dr. Anand Krishnan',
      email: 'anand.krishnan@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-ieee-1',
        name: 'Anjali Menon',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00101',
        isDemoPhone: true,
      },
      {
        id: 'coord-ieee-2',
        name: 'Karthik Ramesh',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00102',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'iedc',
    name: 'IEDC',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: {
      id: 'demo-faculty-iedc',
      name: 'Prof. Meera Thomas',
      email: 'faculty.iedc@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'demo-coord-iedc',
        name: 'Rohan Varma',
        email: 'rohan.iedc@rset.edu.in',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00103',
        isDemoPhone: true,
      },
      {
        id: 'coord-iedc-2',
        name: 'Nikhil Varma',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00104',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'iic',
    name: 'IIC',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: {
      id: 'fac-iic',
      name: 'Dr. Deepa Menon',
      email: 'deepa.menon@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-iic-1',
        name: 'Siddharth Nair',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00105',
        isDemoPhone: true,
      },
      {
        id: 'coord-iic-2',
        name: 'Meenakshi Iyer',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00106',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'cyberblitz',
    name: 'Cyberblitz',
    type: 'Department Association',
    department: 'CSE',
    assignedFaculty: {
      id: 'demo-faculty-cyberblitz',
      name: 'Dr. Rajeshwari Menon',
      email: 'faculty.cse@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'demo-coord-cyberblitz',
        name: 'Nandini Nair',
        email: 'nandini.coord@rset.edu.in',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00107',
        isDemoPhone: true,
      },
      {
        id: 'coord-cyberblitz-2',
        name: 'Arjun Subramanian',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00108',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'electronauts',
    name: 'Electronauts',
    type: 'Department Association',
    department: 'ECE',
    assignedFaculty: {
      id: 'fac-electronauts',
      name: 'Prof. Suresh Babu',
      email: 'suresh.babu@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-electronauts-1',
        name: 'Gautham Krishnan',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00109',
        isDemoPhone: true,
      },
      {
        id: 'coord-electronauts-2',
        name: 'Neha Nambiar',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00110',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'nss',
    name: 'NSS',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: {
      id: 'fac-nss',
      name: 'Prof. Lakshmi Narayanan',
      email: 'lakshmi.narayanan@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-nss-1',
        name: 'Lakshmi Pillai',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00111',
        isDemoPhone: true,
      },
      {
        id: 'coord-nss-2',
        name: 'Rahul Panicker',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00112',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'csi',
    name: 'CSI',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: {
      id: 'fac-csi',
      name: 'Dr. Vinod Varghese',
      email: 'vinod.varghese@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-csi-1',
        name: 'Aditya Kurian',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00113',
        isDemoPhone: true,
      },
      {
        id: 'coord-csi-2',
        name: 'Pooja Nair',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00114',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'acm',
    name: 'ACM',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: {
      id: 'fac-acm',
      name: 'Dr. Priya George',
      email: 'priya.george@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-acm-1',
        name: 'Sneha Thomas',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00115',
        isDemoPhone: true,
      },
      {
        id: 'coord-acm-2',
        name: 'Abhinav Raj',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00116',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'debate-club',
    name: 'Debate Club',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: {
      id: 'fac-debate-club',
      name: 'Prof. Mathew Abraham',
      email: 'mathew.abraham@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-debate-1',
        name: 'Varun Warrier',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00117',
        isDemoPhone: true,
      },
      {
        id: 'coord-debate-2',
        name: 'Ananya Menon',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00118',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'articon',
    name: 'Articon',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: {
      id: 'fac-articon',
      name: 'Dr. Kavitha Pillai',
      email: 'kavitha.pillai@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-articon-1',
        name: 'Devika Rajesh',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00119',
        isDemoPhone: true,
      },
      {
        id: 'coord-articon-2',
        name: 'Pranav Santhosh',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00120',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'quiz-club',
    name: 'Quiz Club',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: {
      id: 'fac-quiz-club',
      name: 'Prof. Rajesh Kurian',
      email: 'rajesh.kurian@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-quiz-1',
        name: 'Nikhil Varghese',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00121',
        isDemoPhone: true,
      },
      {
        id: 'coord-quiz-2',
        name: 'Shreya Unni',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00122',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'malhaar-music-club',
    name: 'Malhaar Music Club',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: {
      id: 'fac-malhaar-music-club',
      name: 'Prof. Sangeetha Nair',
      email: 'sangeetha.nair@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-malhaar-1',
        name: 'Gayathri Suresh',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00123',
        isDemoPhone: true,
      },
      {
        id: 'coord-malhaar-2',
        name: 'Devendra Menon',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00124',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'pravahaa-dance-club',
    name: 'Pravahaa Dance Club',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: {
      id: 'fac-pravahaa-dance-club',
      name: 'Prof. Divya Mathew',
      email: 'divya.mathew@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-pravahaa-1',
        name: 'Riya Joseph',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00125',
        isDemoPhone: true,
      },
      {
        id: 'coord-pravahaa-2',
        name: 'Nandana Krishnan',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00126',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'apptronics',
    name: 'Apptronics',
    type: 'Club / Organization',
    department: null,
    assignedFaculty: {
      id: 'fac-apptronics',
      name: 'Dr. Hariharan Iyer',
      email: 'hariharan.iyer@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-apptronics-1',
        name: 'Vivek Sebastian',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00127',
        isDemoPhone: true,
      },
      {
        id: 'coord-apptronics-2',
        name: 'Kiran Zachariah',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00128',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'i-trax',
    name: 'I-Trax',
    type: 'Department Association',
    department: 'IT',
    assignedFaculty: {
      id: 'fac-i-trax',
      name: 'Dr. Shoba Varghese',
      email: 'shoba.varghese@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-itrax-1',
        name: 'Keerthana Mathew',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00129',
        isDemoPhone: true,
      },
      {
        id: 'coord-itrax-2',
        name: 'Akshay Nair',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00130',
        isDemoPhone: true,
      },
    ],
    status: 'active',
  },
  {
    id: 'eluxtra',
    name: 'Eluxtra',
    type: 'Department Association',
    department: 'EEE',
    assignedFaculty: {
      id: 'fac-eluxtra',
      name: 'Prof. Mohanachandran Nair',
      email: 'mohan.nair@rset.edu.in',
      roleTitle: 'Faculty Advisor',
    },
    assignedCoordinators: [
      {
        id: 'coord-eluxtra-1',
        name: 'Harishankar Mohan',
        roleTitle: 'Lead Coordinator',
        phone: '+91 00000 00131',
        isDemoPhone: true,
      },
      {
        id: 'coord-eluxtra-2',
        name: 'Aiswarya Prakash',
        roleTitle: 'Co-Coordinator',
        phone: '+91 00000 00132',
        isDemoPhone: true,
      },
    ],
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
