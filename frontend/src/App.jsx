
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
import ProjectsPage from './pages/ProjectsPage'
import Settings from './pages/Settings'

import {
  StudentsPage,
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

        <Route
          path="/"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <Navigate to="/dashboard" replace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <Dashboard user={user} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute
              user={user}
              authLoading={authLoading}
              adminOnly
            >
              <AdminDashboard user={user} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <Settings
                user={user}
                onUserUpdated={handleUserUpdated}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/upload-project"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <UploadProject />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <ProjectsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/students"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <StudentsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/technologies"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <TechnologiesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/about"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <AboutPage />
            </ProtectedRoute>
          }
        />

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
