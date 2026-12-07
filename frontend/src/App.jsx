import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'

import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import UploadProject from './pages/UploadProject'
import ProjectsPage from './pages/MySubmissions'
import ProjectExplorer from './pages/ProjectExplorer'
import ProjectDetail from './pages/ProjectDetail'
import StudentsDirectory from './pages/StudentsDirectory'
import StudentProfile from './pages/StudentProfile'
import Settings from './pages/Settings'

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
}) {
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#510000] text-white">
        Checking your account...
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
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
      <div className="flex min-h-screen items-center justify-center bg-[#510000] text-white">
        Checking your account...
      </div>
    )
  }

  const isPublicPage =
    location.pathname === '/login' ||
    location.pathname === '/register'

  // Small helper so every page below stays short.
  const guard = (page, adminOnly = false) => (
    <ProtectedRoute user={user} authLoading={authLoading} adminOnly={adminOnly}>
      {page}
    </ProtectedRoute>
  )

  return (
    <div className="min-h-screen bg-[#fffaf0] text-slate-900 dark:bg-[#180909] dark:text-white">

      {!isPublicPage && user && (
        <Navbar user={user} onLogout={logout} />
      )}

      {error && (
        <p role="alert" className="bg-red-100 p-3 text-center text-red-700">
          {error}
        </p>
      )}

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

        <Route path="/dashboard" element={guard(<Dashboard user={user} />)} />

        <Route
          path="/admin/dashboard"
          element={guard(<AdminDashboard user={user} />, true)}
        />

        <Route
          path="/settings"
          element={guard(<Settings user={user} onUserUpdated={handleUserUpdated} />)}
        />

        <Route path="/upload-project" element={guard(<UploadProject />)} />

        {/* Public gallery with search and filters */}
        <Route path="/projects" element={guard(<ProjectExplorer />)} />
        <Route path="/projects/:id" element={guard(<ProjectDetail user={user} />)} />
        {/* The student's own submissions (the old Projects page) */}
        <Route path="/my-projects" element={guard(<ProjectsPage />)} />

        <Route path="/students" element={guard(<StudentsDirectory />)} />
        <Route path="/students/:id" element={guard(<StudentProfile />)} />

        <Route path="/technologies" element={guard(<TechnologiesPage />)} />
        <Route path="/about" element={guard(<AboutPage />)} />

        <Route
          path="*"
          element={
            <Navigate
              to={user ? '/dashboard' : '/login'}
              replace
            />
          }
        />
      </Routes>

      {!isPublicPage && user && <Footer />}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Site />
    </BrowserRouter>
  )
}