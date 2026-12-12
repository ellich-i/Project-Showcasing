import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from 'react-router-dom'

import AppLayout from './layout/AppLayout'

import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import UploadProject from './pages/UploadProject'
import ProjectsPage from './pages/MySubmissions'
import ProjectExplorer from './pages/ProjectExplorer'
import ProjectDetail from './pages/ProjectDetail'
import SavedProjects from './pages/SavedProjects'
import StudentsDirectory from './pages/StudentsDirectory'
import StudentProfile from './pages/StudentProfile'
import Settings from './pages/Settings'
import ReviewProjects from './pages/ReviewProjects'

import {
  TechnologiesPage,
  AboutPage,
} from './pages/ContentPages'

import { authRequest } from './auth'

function ProtectedRoute({
  user,
  authLoading,
  children,
  adminOnly = false,
  noAdmin = false,
}) {
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app text-ink">
        Checking your account...
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }


  // Pages that admins don't use (they have their own dashboard)
  if (noAdmin && user.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />
  }

  return children
}

function Site() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [error, setError] = useState('')

  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    let active = true

    authRequest('me')
      .then((data) => {
        if (active) setUser(data.user)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function logout() {
    try {
      await authRequest('logout', {})
      setUser(null)
      setError('')
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err.message)
    }
  }

  function handleLogin(loggedInUser) {
    setUser(loggedInUser)
    setError('')

    navigate(
      loggedInUser.role === 'admin'
        ? '/admin/dashboard'
        : '/dashboard',
      { replace: true }
    )
  }

  function handleUserUpdated(updatedUser) {
    setUser((previous) => ({
      ...previous,
      ...updatedUser,
    }))
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app text-ink">
        Checking your account...
      </div>
    )
  }

  const isPublicPage =
    location.pathname === '/login' ||
    location.pathname === '/register'

  // Small helper so every page below stays short.
  const guard = (page, adminOnly = false, noAdmin = false) => (
    <ProtectedRoute
      user={user}
      authLoading={authLoading}
      adminOnly={adminOnly}
      noAdmin={noAdmin}
    >
      {page}
    </ProtectedRoute>
  )

  const routes = (
    <Routes>
      <Route
        path="/login"
        element={
          user ? (
            <Navigate
              to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
              replace
            />
          ) : (
            <AuthPage key="login" onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="/register"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage key="register" register onLogin={handleLogin} />
          )
        }
      />

      <Route path="/" element={guard(<Navigate to="/dashboard" replace />)} />

      <Route path="/dashboard" element={guard(
        user?.role === 'teacher'
          ? <AdminDashboard user={user} />
          : <Dashboard user={user} />,
        false,
        true
      )} />

      <Route
        path="/admin/dashboard"
        element={guard(<AdminDashboard user={user} />, true)}
      />

      <Route
        path="/settings"
        element={guard(<Settings user={user} onUserUpdated={handleUserUpdated} />)}
      />

      <Route path="/upload-project" element={guard(<UploadProject />, false, true)} />
      <Route path="/review" element={guard(<ReviewProjects user={user} />)} />
      {/* Public gallery with search and filters */}
      <Route path="/projects" element={guard(<ProjectExplorer />)} />
      <Route path="/saved" element={guard(<SavedProjects />)} />
      <Route path="/projects/:id" element={guard(<ProjectDetail user={user} />)} />
      {/* The student's own submissions (the old Projects page) */}
      <Route path="/my-projects" element={guard(<ProjectsPage />, false, true)} />

      <Route path="/students" element={guard(<StudentsDirectory />)} />
      <Route path="/students/:id" element={guard(<StudentProfile />)} />

      <Route path="/technologies" element={guard(<TechnologiesPage />)} />
      <Route path="/about" element={guard(<AboutPage />)} />

      <Route
        path="*"
        element={<Navigate to={user ? '/dashboard' : '/login'} replace />}
      />
    </Routes>
  )

  // Login / register (or logged out): no sidebar
  if (isPublicPage || !user) {
    return (
      <div className="min-h-screen bg-app text-ink">
        {error && (
          <p role="alert" className="bg-red-100 p-3 text-center text-red-700">
            {error}
          </p>
        )}
        {routes}
      </div>
    )
  }

  // Logged in: sidebar + top bar layout
  return (
    <AppLayout user={user} onLogout={logout}>
      {error && (
        <p role="alert" className="bg-red-100 p-3 text-center text-red-700">
          {error}
        </p>
      )}
      {routes}
    </AppLayout>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Site />
    </BrowserRouter>
  )
}