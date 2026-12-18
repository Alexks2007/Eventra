import { Bell, CheckCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/StateViews'
import { useAuth } from '../context/useAuth'
import { formatDateTime } from '../lib/formatters'
import {
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notifications'

export function NotificationsPage() {
  const { user, notifications, unreadCount, refreshNotifications } = useAuth()
  const navigate = useNavigate()

  const handleMarkAll = async () => {
    if (!user) return
    await markAllNotificationsRead(user.id)
    await refreshNotifications()
  }

  const handleOpen = async (id: string, link: string | null) => {
    await markNotificationRead(id)
    await refreshNotifications()
    if (link) navigate(link)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F1E8] text-[#092C2B]">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[#092C2B]">
              Notifications
            </h1>
            <p className="mt-1 text-sm text-[#315453]">
              {unreadCount} unread updates across registrations, approvals, and
              TeamUp.
            </p>
          </div>

          {unreadCount > 0 && (
            <Button variant="secondary" size="sm" onClick={handleMarkAll}>
              <CheckCheck className="h-4 w-4" />
              Mark All Read
            </Button>
          )}
        </div>

        <div className="mt-6">
          {notifications.length > 0 ? (
            <div className="divide-y divide-[#092C2B]/10 overflow-hidden rounded-xl border border-[#092C2B]/12 bg-white shadow-xs">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleOpen(n.id, n.link)}
                  className={`flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left transition-colors hover:bg-[#F3F1E8]/50 ${
                    !n.is_read ? 'bg-[#092C2B]/10' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      {!n.is_read && (
                        <span className="h-2 w-2 rounded-full bg-[#C6FF3D] ring-1 ring-[#092C2B]" />
                      )}
                      <h2 className="font-display text-sm font-bold text-[#092C2B]">
                        {n.title}
                      </h2>
                    </div>
                    <p className="mt-1 text-sm text-[#315453]">{n.body}</p>
                    <p className="mt-2 font-mono text-[10px] text-[#315453]/70">
                      {formatDateTime(n.created_at)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Bell className="h-5 w-5" />}
              title="All caught up"
              description="Notifications appear here when you register for events, receive faculty feedback, or get TeamUp requests."
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
