import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase'
import { demoUpdateProfile, isJudgeDemoActive } from './demoStore'
import type { Profile } from '../types/database'

export async function fetchProfile(userId: string): Promise<Profile | null> {
  if (!isSupabaseConfigured || !supabase || isJudgeDemoActive()) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return (data as Profile | null) ?? null
}

export async function updateProfile(
  userId: string,
  updates: {
    full_name: string
    student_id_code?: string | null
    department: string | null
    semester: string | null
  },
): Promise<Profile> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    return demoUpdateProfile(userId, updates)
  }

  const client = requireSupabase()
  const { data, error } = await client
    .from('profiles')
    .update({
      full_name: updates.full_name.trim(),
      department: updates.department?.trim() || null,
      semester: updates.semester?.trim() || null,
    })
    .eq('id', userId)
    .select('*')
    .single()

  if (error) throw new Error(error.message)
  return data as Profile
}
