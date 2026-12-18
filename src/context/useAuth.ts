import { createContext, useContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import type {
  NotificationRecord,
  OrganisationRecord,
  Profile,
  UserRole,
} from '../types/database'

export interface AuthContextValue {
  user: User | null
  session: Session | null
  profile: Profile | null
  assignedOrganisation: OrganisationRecord | null
  notifications: NotificationRecord[]
  unreadCount: number
  loading: boolean
  isConfigured: boolean
  isDemoMode: boolean
  isJudgeDemo: boolean
  signIn: (
    email: string,
    password: string,
    intendedRole?: UserRole,
  ) => Promise<Profile | null>
  enterJudgeDemo: (accountEmail?: string) => Promise<Profile>
  switchDemoAccount: (accountEmail: string) => Promise<Profile>
  resetDemoData: () => void
  signUp: (params: {
    email: string
    password: string
    fullName: string
    studentIdCode?: string
    department?: string
    semester?: string
  }) => Promise<{ requiresEmailConfirmation: boolean }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
  refreshNotifications: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return ctx
}
