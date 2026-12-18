import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import type { UserRole } from '../../types/database'
import { LinkButton } from '../ui/Button'
import { EmptyState, SkeletonCardGrid } from '../ui/StateViews'
import { Footer } from '../layout/Footer'
import { Navbar } from '../layout/Navbar'

interface ProtectedRouteProps {
  allowedRoles?: UserRole[]
  children: ReactNode
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { user, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F3F1E8]">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <SkeletonCardGrid count={3} />
        </main>
        <Footer />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (allowedRoles && (!profile || !allowedRoles.includes(profile.role))) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F3F1E8]">
        <Navbar />
        <main className="mx-auto flex w-full max-w-2xl flex-1 items-center px-4 py-16">
          <EmptyState
            title="Role Access Required"
            description={`This section is restricted to ${allowedRoles.join(' / ')} accounts verified on the server. Your current role is "${profile?.role ?? 'student'}".`}
            action={
              <LinkButton to="/" variant="primary" size="md">
                Return to Home
              </LinkButton>
            }
          />
        </main>
        <Footer />
      </div>
    )
  }

  return <>{children}</>
}
