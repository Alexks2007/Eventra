import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase'
import {
  getDemoNotifications,
  isJudgeDemoActive,
  markAllDemoNotificationsRead,
  markDemoNotificationRead,
} from './demoStore'
import type { NotificationRecord } from '../types/database'

export async function fetchNotifications(
  recipientId: string,
): Promise<NotificationRecord[]> {
  if (!isSupabaseConfigured || !supabase || isJudgeDemoActive()) {
    return getDemoNotifications(recipientId)
  }

  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_id', recipientId)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) throw new Error(error.message)
  return (data ?? []) as NotificationRecord[]
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    markDemoNotificationRead(notificationId)
    return
  }

  const client = requireSupabase()
  const { error } = await client
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)

  if (error) throw new Error(error.message)
}

export async function markAllNotificationsRead(recipientId: string): Promise<void> {
  if (!isSupabaseConfigured || isJudgeDemoActive()) {
    markAllDemoNotificationsRead(recipientId)
    return
  }

  const client = requireSupabase()
  const { error } = await client
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', recipientId)
    .eq('is_read', false)

  if (error) throw new Error(error.message)
}
