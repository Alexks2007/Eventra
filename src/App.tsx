import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/routing/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { AuthPage } from './pages/AuthPage'
import { CoordinatorDashboardPage } from './pages/CoordinatorDashboardPage'
import { EventDetailsPage } from './pages/EventDetailsPage'
import { ExploreEventsPage } from './pages/ExploreEventsPage'
import { FacultyDashboardPage } from './pages/FacultyDashboardPage'
import { HomePage } from './pages/HomePage'
import { JudgeDemoPage } from './pages/JudgeDemoPage'
import { MyEventsPage } from './pages/MyEventsPage'
import { NotificationsPage } from './pages/NotificationsPage'
import { OrganisationsPage } from './pages/OrganisationsPage'
import { ProfilePage } from './pages/ProfilePage'
import { StudentDashboardPage } from './pages/StudentDashboardPage'
import { TeamUpPage } from './pages/TeamUpPage'
import { VenuesPage } from './pages/VenuesPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExploreEventsPage />} />
          <Route path="/events/:id" element={<EventDetailsPage />} />
          <Route path="/organisations" element={<OrganisationsPage />} />
          <Route path="/organisations/:slug" element={<OrganisationsPage />} />
          <Route path="/venues" element={<VenuesPage />} />
          <Route path="/teamup" element={<TeamUpPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/demo" element={<JudgeDemoPage />} />

          {/* Student Portal Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-events"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <MyEventsPage />
              </ProtectedRoute>
            }
          />

          {/* Shared Authenticated Routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />

          {/* Coordinator Portal Routes */}
          <Route
            path="/coordinator"
            element={
              <ProtectedRoute allowedRoles={['coordinator']}>
                <CoordinatorDashboardPage view="dashboard" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coordinator/create"
            element={
              <ProtectedRoute allowedRoles={['coordinator']}>
                <CoordinatorDashboardPage view="create" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coordinator/events"
            element={
              <ProtectedRoute allowedRoles={['coordinator']}>
                <CoordinatorDashboardPage view="events" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coordinator/registrations"
            element={
              <ProtectedRoute allowedRoles={['coordinator']}>
                <CoordinatorDashboardPage view="registrations" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coordinator/teamup"
            element={
              <ProtectedRoute allowedRoles={['coordinator']}>
                <CoordinatorDashboardPage view="teamup" />
              </ProtectedRoute>
            }
          />

          {/* Faculty Portal Routes */}
          <Route
            path="/faculty"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <FacultyDashboardPage view="dashboard" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/faculty/pending"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <FacultyDashboardPage view="pending" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/faculty/reviewed"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <FacultyDashboardPage view="reviewed" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/faculty/history"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <FacultyDashboardPage view="history" />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
