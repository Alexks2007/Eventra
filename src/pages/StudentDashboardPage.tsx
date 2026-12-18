import { ArrowRight, Bell, Calendar, Compass, Sparkles, Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { EventCard } from '../components/events/EventCard'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { LinkButton } from '../components/ui/Button'
import { EmptyState, SkeletonCardGrid } from '../components/ui/StateViews'
import { useAuth } from '../context/useAuth'
import {
  formatDateTime,
  formatEventDate,
  getEventVenueName,
  isEventCompleted,
} from '../lib/formatters'
import { subscribeDemoStore } from '../services/demoStore'
import {
  fetchMyBookmarkIds,
  fetchMyRegistrations,
  fetchPublishedEvents,
  toggleBookmark,
} from '../services/events'
import { fetchTeams } from '../services/teams'
import type { EventRecord, RegistrationRecord, TeamRecord } from '../types/database'

export function StudentDashboardPage() {
  const { user, profile, notifications, unreadCount } = useAuth()
  const [events, setEvents] = useState<EventRecord[]>([])
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([])
  const [bookmarkIds, setBookmarkIds] = useState<string[]>([])
  const [teams, setTeams] = useState<TeamRecord[]>([])
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    if (!user) return
    try {
      const [evts, regs, bIds, allTeams] = await Promise.all([
        fetchPublishedEvents(),
        fetchMyRegistrations(user.id),
        fetchMyBookmarkIds(user.id),
        fetchTeams(),
      ])
      setEvents(evts)
      setRegistrations(regs)
      setBookmarkIds(bIds)
      setTeams(allTeams)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) void loadData()
    })
    const unsub = subscribeDemoStore(() => {
      if (active) void loadData()
    })
    return () => {
      active = false
      unsub()
    }
  }, [loadData])

  const upcomingRegistered = registrations.filter(
    (r) => r.status === 'registered' && r.event,
  )
  const registeredEventIds = new Set(upcomingRegistered.map((r) => r.event_id))
  const upcomingEvents = events.filter((e) => !isEventCompleted(e))
  const recommendedEvents = upcomingEvents
    .filter((e) => !registeredEventIds.has(e.id))
    .slice(0, 3)
  const recentlyAddedEvents = [...upcomingEvents]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 3)

  const myTeams = teams.filter((t) =>
    (t.members ?? []).some((m) => m.student_id === user?.id),
  )

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F1E8] text-[#092C2B]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Welcome Banner */}
        <section className="border border-[#092C2B] bg-[#092C2B] p-6 text-[#F3F1E8] sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C6FF3D]">
                Student Portal • {profile?.student_id_code || 'RSET Student'}
                {profile?.department ? ` • ${profile.department}` : ''}
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#F3F1E8] sm:text-4xl">
                Welcome back, {profile?.full_name || 'Student'}.
              </h1>
              <p className="mt-2 max-w-xl text-sm text-[#F3F1E8]/80">
                Track your upcoming campus registrations, discover newly
                approved events, and build squads on TeamUp.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <LinkButton to="/explore" variant="lime" size="md">
                <Compass className="h-4 w-4" />
                Discover Events
              </LinkButton>
              <LinkButton to="/teamup" variant="outline-light" size="md">
                <Users className="h-4 w-4" />
                Quick TeamUp ({myTeams.length} squads)
              </LinkButton>
            </div>
          </div>
        </section>

        {/* Upcoming Registered & Notifications Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="border border-[#092C2B]/15 bg-[#FAF9F4] p-6 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[#092C2B]/12 pb-3">
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-extrabold text-[#092C2B]">
                <Calendar className="h-4 w-4" />
                Upcoming Registered Events ({upcomingRegistered.length})
              </h2>
              <Link
                to="/my-events"
                className="font-mono text-xs font-semibold text-[#092C2B] hover:underline"
              >
                My Activities →
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {upcomingRegistered.length > 0 ? (
                upcomingRegistered.slice(0, 4).map((reg) => (
                  <Link
                    key={reg.id}
                    to={`/events/${reg.event!.id}`}
                    className="flex items-center justify-between gap-4 border border-[#092C2B]/12 bg-white p-3.5 transition-colors hover:border-[#092C2B]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-[#092C2B]">
                        {reg.event!.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#092C2B]/65">
                        {formatEventDate(reg.event!.event_date)} •{' '}
                        {getEventVenueName(reg.event!)}
                      </p>
                    </div>
                    <span className="shrink-0 bg-[#C6FF3D] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#092C2B]">
                      Registered
                    </span>
                  </Link>
                ))
              ) : (
                <EmptyState
                  title="No active registrations yet"
                  description="Explore campus workshops, hackathons, and cultural nights to register."
                  action={
                    <LinkButton to="/explore" variant="teal" size="sm">
                      Browse Events
                    </LinkButton>
                  }
                />
              )}
            </div>
          </section>

          <section className="border border-[#092C2B]/15 bg-[#FAF9F4] p-6 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[#092C2B]/12 pb-3">
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-extrabold text-[#092C2B]">
                <Bell className="h-4 w-4" />
                Notifications ({unreadCount} unread)
              </h2>
              <Link
                to="/notifications"
                className="font-mono text-xs font-semibold text-[#092C2B] hover:underline"
              >
                View all →
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {notifications.length > 0 ? (
                notifications.slice(0, 4).map((n) => (
                  <Link
                    key={n.id}
                    to={n.link || '/notifications'}
                    className={`block border p-3 text-xs transition-colors hover:border-[#092C2B] ${
                      !n.is_read
                        ? 'border-[#092C2B]/30 bg-[#C6FF3D]/20'
                        : 'border-[#092C2B]/10 bg-white'
                    }`}
                  >
                    <p className="font-bold text-[#092C2B]">{n.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-[#092C2B]/75">
                      {n.body}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[#092C2B]/50">
                      {formatDateTime(n.created_at)}
                    </p>
                  </Link>
                ))
              ) : (
                <p className="py-8 text-center text-xs text-[#092C2B]/65">
                  You have no notifications yet.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Recommended Events */}
        <section className="mt-10">
          <div className="flex items-end justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]/65">
                <Sparkles className="h-3.5 w-3.5" />
                Recommended for you
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#092C2B]">
                Recommended Events
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#092C2B] hover:underline"
            >
              Discover all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5">
            {loading ? (
              <SkeletonCardGrid count={3} />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {recommendedEvents.map((ev, idx) => (
                  <EventCard
                    key={ev.id}
                    event={ev}
                    index={idx}
                    isBookmarked={bookmarkIds.includes(ev.id)}
                    onToggleBookmark={async (id) => {
                      if (!user) return
                      await toggleBookmark(id, user.id, bookmarkIds.includes(id))
                      await loadData()
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Recently Added Events */}
        {!loading && recentlyAddedEvents.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-2xl font-extrabold text-[#092C2B]">
              Recently Added Events
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recentlyAddedEvents.map((ev, idx) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  index={idx}
                  isBookmarked={bookmarkIds.includes(ev.id)}
                  onToggleBookmark={async (id) => {
                    if (!user) return
                    await toggleBookmark(id, user.id, bookmarkIds.includes(id))
                    await loadData()
                  }}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}
