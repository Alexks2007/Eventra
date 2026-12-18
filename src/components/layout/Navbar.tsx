import {
  ArrowLeftRight,
  Bell,
  BookOpen,
  Check,
  CheckCheck,
  ChevronDown,
  GraduationCap,
  LogOut,
  Menu,
  RotateCcw,
  Search,
  Sparkles,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { getJudgeDemoAccounts } from '../../services/demoStore'
import { markAllNotificationsRead, markNotificationRead } from '../../services/notifications'
import type { UserRole } from '../../types/database'
import { BrandMark } from '../ui/BrandMark'
import { LinkButton } from '../ui/Button'

interface NavbarProps {
  searchQuery?: string
  onSearchChange?: (value: string) => void
}

const PUBLIC_NAV = [
  { label: 'Discover', to: '/explore', hashId: 'discover' },
  { label: 'Organizations', to: '/organisations', hashId: 'organizations' },
  { label: 'Venues', to: '/venues', hashId: 'venues' },
  { label: 'TeamUp', to: '/teamup', hashId: 'teamup' },
]

const ROLE_NAV: Record<UserRole, { label: string; to: string }[]> = {
  student: [
    { label: 'Dashboard', to: '/student' },
    { label: 'Discover', to: '/explore' },
    { label: 'My Activities', to: '/my-events' },
    { label: 'TeamUp', to: '/teamup' },
    { label: 'Profile', to: '/profile' },
  ],
  coordinator: [
    { label: 'Dashboard', to: '/coordinator' },
    { label: 'Create Event', to: '/coordinator/create' },
    { label: 'My Events', to: '/coordinator/events' },
    { label: 'Registrations', to: '/coordinator/registrations' },
    { label: 'TeamUp Management', to: '/coordinator/teamup' },
    { label: 'Profile', to: '/profile' },
  ],
  faculty: [
    { label: 'Dashboard', to: '/faculty' },
    { label: 'Pending Approvals', to: '/faculty/pending' },
    { label: 'Reviewed Events', to: '/faculty/reviewed' },
    { label: 'Approval History', to: '/faculty/history' },
    { label: 'Profile', to: '/profile' },
  ],
}

export function Navbar({ searchQuery = '', onSearchChange }: NavbarProps) {
  const {
    user,
    profile,
    assignedOrganisation,
    notifications,
    unreadCount,
    isDemoMode,
    isJudgeDemo,
    signOut,
    switchDemoAccount,
    resetDemoData,
    refreshNotifications,
  } = useAuth()
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [switchRoleOpen, setSwitchRoleOpen] = useState(false)
  const [resetDone, setResetDone] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const judgeDemoAccounts = isJudgeDemo ? getJudgeDemoAccounts() : []

  const activeRoleNav = user && profile ? ROLE_NAV[profile.role] : null

  const handlePublicNavClick = (
    e: React.MouseEvent,
    item: { to: string; hashId: string },
  ) => {
    setMobileOpen(false)
    if (location.pathname === '/') {
      const target = document.getElementById(item.hashId)
      if (target) {
        e.preventDefault()
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }

  const handleSearchInput = (value: string) => {
    onSearchChange?.(value)
    if (location.pathname === '/' && value.trim().length > 0) {
      const discoverEl = document.getElementById('discover')
      if (discoverEl) {
        const rect = discoverEl.getBoundingClientRect()
        if (rect.top > window.innerHeight * 0.7 || rect.bottom < 0) {
          discoverEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }
    }
  }

  const handleSignOut = async () => {
    setMobileOpen(false)
    setProfileMenuOpen(false)
    setSwitchRoleOpen(false)
    await signOut()
    navigate('/login')
  }

  const handleSwitchDemoRole = async (
    accountEmail: string,
    role: UserRole,
  ) => {
    setSwitchRoleOpen(false)
    setMobileOpen(false)
    setProfileMenuOpen(false)
    setNotifOpen(false)
    await switchDemoAccount(accountEmail)
    if (role === 'student' && location.pathname.startsWith('/teamup')) {
      return
    }
    const target =
      role === 'coordinator'
        ? '/coordinator/events'
        : role === 'faculty'
          ? '/faculty/pending'
          : '/student'
    navigate(target)
  }

  const handleResetDemo = () => {
    setSwitchRoleOpen(false)
    resetDemoData()
    setResetDone(true)
    window.setTimeout(() => setResetDone(false), 2500)
  }

  const handleNotificationClick = async (id: string, link: string | null) => {
    setNotifOpen(false)
    try {
      await markNotificationRead(id)
      await refreshNotifications()
    } catch {
      // ignore
    }
    if (link) navigate(link)
  }

  const handleMarkAllRead = async () => {
    if (!user) return
    await markAllNotificationsRead(user.id)
    await refreshNotifications()
  }

  const brandDestination =
    user && profile
      ? profile.role === 'coordinator'
        ? '/coordinator'
        : profile.role === 'faculty'
          ? '/faculty'
          : '/student'
      : '/'

  return (
    <header className="sticky top-0 z-50 border-b border-[#F3F1E8]/15 bg-[#092C2B]/96 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[68px] sm:px-6 lg:px-8">
        <div className="flex items-center gap-5 lg:gap-6">
          <BrandMark tone="dark" size="md" to={brandDestination} />

          <span
            className={`hidden h-5 w-px bg-[#F3F1E8]/18 ${
              activeRoleNav ? 'lg:block' : 'md:block'
            }`}
            aria-hidden="true"
          />

          {/* Role-Specific Navigation vs Public Guest Navigation */}
          {activeRoleNav ? (
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Portal">
              {activeRoleNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={
                    item.to === '/student' ||
                    item.to === '/coordinator' ||
                    item.to === '/faculty'
                  }
                  className={({ isActive }) =>
                    `px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                      isActive
                        ? 'bg-[#C6FF3D] text-[#092C2B]'
                        : 'text-[#F3F1E8]/80 hover:text-[#C6FF3D]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          ) : (
            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={(e) => handlePublicNavClick(e, item)}
                  className={({ isActive }) =>
                    `px-3 py-1.5 font-sans text-[13px] font-semibold tracking-[0.02em] transition-colors ${
                      isActive && location.pathname !== '/'
                        ? 'text-[#C6FF3D]'
                        : 'text-[#F3F1E8]/80 hover:text-[#C6FF3D]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <a
                href="/#about"
                onClick={(e) => {
                  if (location.pathname === '/') {
                    e.preventDefault()
                    document
                      .getElementById('about')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                }}
                className="px-3 py-1.5 font-sans text-[13px] font-semibold tracking-[0.02em] text-[#F3F1E8]/80 transition-colors hover:text-[#C6FF3D]"
              >
                About
              </a>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {!user && onSearchChange && (
            <div className="hidden items-center sm:flex">
              {searchOpen ? (
                <div className="flex h-9 items-center gap-2 border border-[#F3F1E8]/25 bg-[#061F1E] px-3 focus-within:border-[#C6FF3D]">
                  <Search className="h-3.5 w-3.5 shrink-0 text-[#C6FF3D]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearchInput(e.target.value)}
                    placeholder="Search events..."
                    aria-label="Search campus events"
                    autoFocus
                    className="w-40 bg-transparent text-xs text-[#F3F1E8] placeholder:text-[#F3F1E8]/45 focus:outline-none lg:w-52"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onSearchChange('')
                      setSearchOpen(false)
                    }}
                    aria-label="Close search"
                    className="cursor-pointer text-[#F3F1E8]/60 hover:text-[#C6FF3D]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Open event search"
                  className="inline-flex h-9 cursor-pointer items-center gap-2 border border-[#F3F1E8]/20 bg-[#061F1E] px-3 font-mono text-[11px] uppercase tracking-wider text-[#F3F1E8]/85 transition-colors hover:border-[#C6FF3D] hover:text-[#C6FF3D]"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">Search</span>
                </button>
              )}
            </div>
          )}

          {user && profile ? (
            <>
              {/* Notifications Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev)
                    setProfileMenuOpen(false)
                  }}
                  aria-label="Notifications"
                  className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#F3F1E8]/20 bg-[#061F1E] text-[#F3F1E8] transition-colors hover:border-[#C6FF3D] hover:text-[#C6FF3D]"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center bg-[#C6FF3D] px-1 font-mono text-[10px] font-bold text-[#092C2B]">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 overflow-hidden border-2 border-[#092C2B] bg-[#F3F1E8] text-[#092C2B] shadow-2xl">
                    <div className="flex items-center justify-between border-b border-[#092C2B]/15 bg-[#092C2B] px-4 py-2.5 text-[#F3F1E8]">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#C6FF3D]">
                        Notifications
                      </span>
                      <div className="flex items-center gap-2">
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[#F3F1E8] hover:text-[#C6FF3D]"
                          >
                            <CheckCheck className="h-3 w-3" />
                            Read all
                          </button>
                        )}
                        <Link
                          to="/notifications"
                          onClick={() => setNotifOpen(false)}
                          className="text-[11px] font-semibold text-[#C6FF3D] underline"
                        >
                          View all
                        </Link>
                      </div>
                    </div>

                    <div className="max-h-72 divide-y divide-[#092C2B]/10 overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.slice(0, 6).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => handleNotificationClick(n.id, n.link)}
                            className={`w-full cursor-pointer px-4 py-3 text-left hover:bg-[#FAF9F4] ${
                              !n.is_read ? 'bg-[#C6FF3D]/15' : ''
                            }`}
                          >
                            <p className="text-xs font-bold text-[#092C2B]">
                              {n.title}
                            </p>
                            <p className="mt-1 line-clamp-2 text-xs text-[#092C2B]/75">
                              {n.body}
                            </p>
                          </button>
                        ))
                      ) : (
                        <p className="px-4 py-8 text-center text-xs text-[#092C2B]/65">
                          No notifications yet.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Dropdown */}
              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen((prev) => !prev)
                    setNotifOpen(false)
                  }}
                  className="inline-flex h-9 cursor-pointer items-center gap-2 border border-[#F3F1E8]/20 bg-[#061F1E] px-3 font-mono text-xs text-[#F3F1E8] transition-colors hover:border-[#C6FF3D]"
                >
                  <UserIcon className="h-3.5 w-3.5 text-[#C6FF3D]" />
                  <span className="max-w-28 truncate">{profile.full_name}</span>
                  <span className="bg-[#C6FF3D] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#092C2B]">
                    {profile.role}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#F3F1E8]/70" />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 border-2 border-[#092C2B] bg-[#F3F1E8] p-3 text-[#092C2B] shadow-2xl">
                    <div className="border-b border-[#092C2B]/12 pb-2.5">
                      <p className="font-display text-sm font-bold text-[#092C2B]">
                        {profile.full_name}
                      </p>
                      <p className="truncate font-mono text-[11px] text-[#092C2B]/70">
                        {profile.email}
                      </p>
                      {assignedOrganisation && (
                        <p className="mt-1 font-mono text-[10px] font-semibold uppercase text-[#092C2B]">
                          Org: {assignedOrganisation.name}
                        </p>
                      )}
                      {isDemoMode && (
                        <span className="mt-1.5 inline-block bg-[#092C2B] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#C6FF3D]">
                          Frontend Demo Session
                        </span>
                      )}
                    </div>

                    <div className="mt-2 space-y-1">
                      <Link
                        to="/"
                        onClick={() => setProfileMenuOpen(false)}
                        className="block px-2.5 py-1.5 text-xs font-semibold hover:bg-[#092C2B]/8"
                      >
                        Public Homepage
                      </Link>
                      <Link
                        to="/profile"
                        onClick={() => setProfileMenuOpen(false)}
                        className="block px-2.5 py-1.5 text-xs font-semibold hover:bg-[#092C2B]/8"
                      >
                        Profile &amp; Settings
                      </Link>
                      <Link
                        to="/notifications"
                        onClick={() => setProfileMenuOpen(false)}
                        className="block px-2.5 py-1.5 text-xs font-semibold hover:bg-[#092C2B]/8"
                      >
                        Notifications ({unreadCount} unread)
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex w-full cursor-pointer items-center gap-2 border-t border-[#092C2B]/12 px-2.5 pt-2.5 text-left text-xs font-bold text-red-800 hover:underline"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className="px-3 py-1.5 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#F3F1E8] transition-colors hover:text-[#C6FF3D]"
              >
                Login
              </Link>
              <LinkButton to="/login?mode=signup" variant="lime" size="sm">
                Get Started
              </LinkButton>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#F3F1E8]/20 bg-[#061F1E] text-[#F3F1E8] hover:border-[#C6FF3D] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#F3F1E8]/15 bg-[#061F1E] px-4 py-4 lg:hidden">
          {!user && onSearchChange && (
            <div className="mb-3 flex h-10 items-center gap-2 border border-[#F3F1E8]/20 bg-[#092C2B] px-3">
              <Search className="h-4 w-4 shrink-0 text-[#C6FF3D]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchInput(e.target.value)}
                placeholder="Search campus events..."
                aria-label="Search campus events"
                className="w-full bg-transparent text-sm text-[#F3F1E8] placeholder:text-[#F3F1E8]/45 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="cursor-pointer text-[#F3F1E8]/70"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          <nav className="flex flex-col gap-1" aria-label="Mobile primary">
            {activeRoleNav
              ? activeRoleNav.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `px-3 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] ${
                        isActive
                          ? 'bg-[#C6FF3D] text-[#092C2B]'
                          : 'text-[#F3F1E8] hover:bg-[#092C2B]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))
              : PUBLIC_NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={(e) => handlePublicNavClick(e, item)}
                    className="px-3 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E8] hover:bg-[#092C2B] hover:text-[#C6FF3D]"
                  >
                    {item.label}
                  </NavLink>
                ))}

            <div className="mt-2 border-t border-[#F3F1E8]/12 pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full cursor-pointer border border-[#F3F1E8]/25 px-3 py-2 text-left font-mono text-xs uppercase tracking-wider text-[#F3F1E8]"
                >
                  Logout ({profile?.role})
                </button>
              ) : (
                <LinkButton to="/login" variant="lime" size="md" className="w-full">
                  Login / Get Started
                </LinkButton>
              )}
            </div>
          </nav>
        </div>
      )}

      {/* Competition Demo Mode & Switch Role Utility Bar */}
      {user && profile && isJudgeDemo && (
        <div className="border-t border-[#C6FF3D]/30 bg-[#061F1E] text-[#F3F1E8]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 bg-[#C6FF3D] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#092C2B]">
                <Sparkles className="h-3 w-3" />
                Competition Demo Mode
              </span>
              <span className="font-mono text-[11px] text-[#F3F1E8]/90">
                Active:{' '}
                <strong className="text-[#C6FF3D]">
                  {profile.role === 'coordinator'
                    ? 'Coordinator'
                    : profile.role === 'faculty'
                      ? 'Faculty'
                      : 'Student'}
                  {assignedOrganisation ? ` • ${assignedOrganisation.name}` : ''}
                </strong>{' '}
                <span className="hidden text-[#F3F1E8]/60 sm:inline">
                  ({profile.full_name})
                </span>
              </span>
            </div>

            <div className="relative flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSwitchRoleOpen((prev) => !prev)
                  setNotifOpen(false)
                  setProfileMenuOpen(false)
                }}
                aria-expanded={switchRoleOpen}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#C6FF3D]/60 bg-[#092C2B] px-3 font-mono text-[11px] font-bold uppercase tracking-wider text-[#C6FF3D] transition-colors hover:bg-[#C6FF3D] hover:text-[#092C2B]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Switch Role
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              <Link
                to="/demo"
                onClick={() => setSwitchRoleOpen(false)}
                className="inline-flex h-8 items-center border border-[#F3F1E8]/20 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F3F1E8]/85 transition-colors hover:border-[#C6FF3D] hover:text-[#C6FF3D]"
              >
                Judge Demo
              </Link>

              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex h-8 cursor-pointer items-center gap-1 border border-[#F3F1E8]/20 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F3F1E8]/85 transition-colors hover:border-[#C6FF3D] hover:text-[#C6FF3D]"
              >
                <RotateCcw className="h-3 w-3" />
                {resetDone ? 'Demo Reset ✓' : 'Reset Demo'}
              </button>

              {switchRoleOpen && (
                <div className="absolute right-0 top-10 z-50 w-80 border-2 border-[#092C2B] bg-[#F3F1E8] p-3 text-[#092C2B] shadow-2xl">
                  <div className="border-b border-[#092C2B]/12 pb-2">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#092C2B]">
                      Switch Role (Demo Session)
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#092C2B]/70">
                      Jump directly to any portal without logging out.
                    </p>
                  </div>

                  <div className="mt-2.5 space-y-1.5">
                    {judgeDemoAccounts.map((acct) => {
                      const isCurrent =
                        profile.email.toLowerCase() === acct.email.toLowerCase()
                      const Icon =
                        acct.role === 'coordinator'
                          ? Users
                          : acct.role === 'faculty'
                            ? BookOpen
                            : GraduationCap
                      return (
                        <button
                          key={acct.email}
                          type="button"
                          onClick={() =>
                            handleSwitchDemoRole(acct.email, acct.role)
                          }
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                            isCurrent
                              ? 'border-[#092C2B] bg-[#092C2B] text-[#F3F1E8]'
                              : 'border-[#092C2B]/15 bg-white text-[#092C2B] hover:border-[#092C2B]/45'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
                                isCurrent
                                  ? 'bg-[#C6FF3D] text-[#092C2B]'
                                  : 'bg-[#092C2B]/8 text-[#092C2B]'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-display text-xs font-bold">
                                {acct.label}
                              </p>
                              <p
                                className={`truncate font-mono text-[10px] ${
                                  isCurrent
                                    ? 'text-[#F3F1E8]/75'
                                    : 'text-[#092C2B]/60'
                                }`}
                              >
                                {acct.fullName}
                              </p>
                            </div>
                          </div>
                          {isCurrent && (
                            <Check className="h-4 w-4 shrink-0 text-[#C6FF3D]" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
