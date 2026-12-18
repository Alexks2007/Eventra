import type { Session, User } from '@supabase/supabase-js'
import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase'
import {
  demoSignIn,
  demoSignOut,
  demoStudentSignUp,
  enterJudgeDemoAccount,
  getDemoNotifications,
  getDemoSession,
  isJudgeDemoActive,
  resetDemoStore,
  subscribeDemoStore,
} from '../services/demoStore'
import { fetchNotifications } from '../services/notifications'
import { fetchMyAssignedOrganisation } from '../services/organisations'
import { fetchProfile } from '../services/profile'
import type {
  NotificationRecord,
  OrganisationRecord,
  Profile,
  UserRole,
} from '../types/database'
import { AuthContext } from './useAuth'

function makeDemoUser(profile: Profile): User {
  return {
    id: profile.id,
    email: profile.email,
    app_metadata: {},
    user_metadata: { full_name: profile.full_name },
    aud: 'authenticated',
    created_at: profile.created_at,
  } as User
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [assignedOrganisation, setAssignedOrganisation] =
    useState<OrganisationRecord | null>(null)
  const [notifications, setNotifications] = useState<NotificationRecord[]>([])
  const [isJudgeDemoState, setIsJudgeDemoState] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)

  const syncDemoSession = useCallback(() => {
    const demo = getDemoSession()
    if (demo.profile) {
      setProfile(demo.profile)
      setUser(makeDemoUser(demo.profile))
      setAssignedOrganisation(demo.assignedOrganisation)
      setNotifications(getDemoNotifications(demo.profile.id))
      setIsJudgeDemoState(isJudgeDemoActive())
    } else {
      setProfile(null)
      setUser(null)
      setAssignedOrganisation(null)
      setNotifications([])
      setIsJudgeDemoState(false)
    }
  }, [])

  const loadUserData = useCallback(async (uid: string) => {
    try {
      const userProfile = await fetchProfile(uid)
      setProfile(userProfile)

      if (
        userProfile &&
        (userProfile.role === 'coordinator' || userProfile.role === 'faculty')
      ) {
        const org = await fetchMyAssignedOrganisation(uid, userProfile.role)
        setAssignedOrganisation(org)
      } else {
        setAssignedOrganisation(null)
      }

      const notifs = await fetchNotifications(uid)
      setNotifications(notifs)
    } catch {
      setProfile(null)
      setAssignedOrganisation(null)
      setNotifications([])
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return subscribeDemoStore(() => {
        syncDemoSession()
      })
    }

    let mounted = true

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return
      setSession(data.session)
      setUser(data.session?.user ?? null)
      if (data.session?.user) {
        await loadUserData(data.session.user.id)
      }
      if (mounted) setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, nextSession) => {
        if (!mounted) return
        setSession(nextSession)
        setUser(nextSession?.user ?? null)
        if (nextSession?.user) {
          await loadUserData(nextSession.user.id)
        } else {
          setProfile(null)
          setAssignedOrganisation(null)
          setNotifications([])
        }
        setLoading(false)
      },
    )

    const unsubDemo = subscribeDemoStore(() => {
      if (!mounted) return
      if (isJudgeDemoActive()) {
        syncDemoSession()
      }
    })

    return () => {
      mounted = false
      unsubDemo()
      listener.subscription.unsubscribe()
    }
  }, [loadUserData, syncDemoSession])

  const signIn = async (
    email: string,
    password: string,
    intendedRole?: UserRole,
  ): Promise<Profile | null> => {
    if (!isSupabaseConfigured) {
      const signedInProfile = demoSignIn(email, password, intendedRole)
      syncDemoSession()
      return signedInProfile
    }
    const client = requireSupabase()
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) throw new Error(error.message)

    if (data.user) {
      const userProfile = await fetchProfile(data.user.id)
      if (intendedRole && userProfile && userProfile.role !== intendedRole) {
        await client.auth.signOut()
        const actualLabel =
          userProfile.role === 'coordinator'
            ? 'Coordinator'
            : userProfile.role === 'faculty'
              ? 'Faculty'
              : 'Student'
        throw new Error(
          `This account is assigned as ${actualLabel}. Please select "${actualLabel}" above to sign in.`,
        )
      }
      return userProfile
    }
    return null
  }

  const signUp = async (params: {
    email: string
    password: string
    fullName: string
    studentIdCode?: string
    department?: string
    semester?: string
  }) => {
    if (!isSupabaseConfigured) {
      demoStudentSignUp(params)
      syncDemoSession()
      return { requiresEmailConfirmation: false }
    }

    const client = requireSupabase()
    const { data, error } = await client.auth.signUp({
      email: params.email.trim(),
      password: params.password,
      options: {
        data: {
          full_name: params.fullName.trim(),
        },
      },
    })
    if (error) throw new Error(error.message)

    if (data.user && data.session) {
      await client
        .from('profiles')
        .update({
          full_name: params.fullName.trim(),
          department: params.department?.trim() || null,
          semester: params.semester?.trim() || null,
        })
        .eq('id', data.user.id)
      await loadUserData(data.user.id)
    }

    return {
      requiresEmailConfirmation: !data.session,
    }
  }

  const enterJudgeDemo = async (
    accountEmail = 'aarav.student@rset.edu.in',
  ): Promise<Profile> => {
    if (session) {
      throw new Error(
        'Please sign out of your production account before entering Competition Demo Mode.',
      )
    }
    const demoProfile = enterJudgeDemoAccount(accountEmail)
    syncDemoSession()
    return demoProfile
  }

  const switchDemoAccount = async (accountEmail: string): Promise<Profile> => {
    if (session || !isJudgeDemoState) {
      throw new Error(
        'Role switching is only available inside Competition Demo Mode.',
      )
    }
    const switchedProfile = enterJudgeDemoAccount(accountEmail)
    syncDemoSession()
    return switchedProfile
  }

  const resetDemoData = () => {
    if (session) {
      throw new Error(
        'Cannot reset demo data while signed in to a production account.',
      )
    }
    resetDemoStore()
    syncDemoSession()
  }

  const signOut = async () => {
    if (!isSupabaseConfigured || !session) {
      demoSignOut()
      syncDemoSession()
      return
    }
    const client = requireSupabase()
    const { error } = await client.auth.signOut()
    if (error) throw new Error(error.message)
  }

  const refreshProfile = async () => {
    if (!user) return
    if (!isSupabaseConfigured) {
      syncDemoSession()
      return
    }
    await loadUserData(user.id)
  }

  const refreshNotifications = async () => {
    if (!user) return
    if (!isSupabaseConfigured) {
      syncDemoSession()
      return
    }
    const notifs = await fetchNotifications(user.id)
    setNotifications(notifs)
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length
  const isJudgeDemo = !session && isJudgeDemoState

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        assignedOrganisation,
        notifications,
        unreadCount,
        loading,
        isConfigured: isSupabaseConfigured,
        isDemoMode: !isSupabaseConfigured || isJudgeDemo,
        isJudgeDemo,
        signIn,
        enterJudgeDemo,
        switchDemoAccount,
        resetDemoData,
        signUp,
        signOut,
        refreshProfile,
        refreshNotifications,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
