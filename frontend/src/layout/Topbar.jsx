import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Menu,
  Search,
  ChevronDown,
  LayoutDashboard,
  ShieldCheck,
  Settings,
  LogOut,
} from 'lucide-react'

import ThemeToggle from '../components/ThemeToggle'
import { getPageTitle } from './navItems'

const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

function Avatar({ user }) {
  const [failed, setFailed] = useState(false)

  const url =
    user?.avatar_url && !failed ? `${API_BASE}${user.avatar_url}` : null

  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-accent-500 bg-primary text-sm font-bold text-white">
      {url ? (
        <img
          src={url}
          alt="Profile"
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        user?.full_name?.charAt(0)?.toUpperCase() || 'U'
      )}
    </span>
  )
}

export default function Topbar({ user, onOpenMobile, onLogout }) {
  const { pathname } = useLocation()
  const [accountOpen, setAccountOpen] = useState(false)
  const menuRef = useRef(null)

  const isAdmin = user?.role === 'admin'
  const dashboardPath = isAdmin ? '/admin/dashboard' : '/dashboard'

  // Close the dropdown when the page changes
  useEffect(() => {
    setAccountOpen(false)
  }, [pathname])

  // Close the dropdown when clicking outside of it
  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const itemClass =
    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink hover:bg-surface-muted'

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur sm:px-6">

      {/* Left: mobile menu button + page title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onOpenMobile}
          aria-label="Open menu"
          className="grid h-9 w-9 place-items-center rounded-lg text-ink-muted hover:bg-surface-muted lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold uppercase tracking-[0.15em] text-ink-muted">
            BSIT Showcase / {isAdmin ? 'Admin' : user?.role === 'teacher' ? 'Teacher' : 'Student'}
          </p>
          <h1 className="truncate text-lg font-extrabold leading-tight text-ink">
            {getPageTitle(pathname)}
          </h1>
        </div>
      </div>

      {/* Right: search, theme, account */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <Link
          to="/projects"
          aria-label="Search BSIT projects"
          className="grid h-9 w-9 place-items-center rounded-lg text-ink-muted hover:bg-surface-muted"
        >
          <Search size={18} />
        </Link>

        <ThemeToggle />

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setAccountOpen(!accountOpen)}
            aria-label="Open account menu"
            aria-expanded={accountOpen}
            className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-surface-muted"
          >
            <Avatar user={user} />
            <span className="hidden max-w-[10rem] truncate text-sm font-bold text-ink md:block">
              {user.full_name}
            </span>
            <ChevronDown size={16} className="text-ink-muted" />
          </button>

          {accountOpen && (
            <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-line bg-surface p-2 shadow-xl">
              <div className="border-b border-line px-3 py-3">
                <p className="truncate text-sm font-bold text-ink">
                  {user.full_name}
                </p>
                <p className="truncate text-xs text-ink-muted">
                  {user.email}
                </p>
                <span className="mt-2 inline-block rounded-full bg-primary/10 px-2 py-1 text-xs font-semibold capitalize text-primary dark:text-accent-400">
                  {user.role}
                </span>
              </div>

              <Link to={dashboardPath} className={itemClass}>
                {isAdmin ? <ShieldCheck size={17} /> : <LayoutDashboard size={17} />}
                Dashboard
              </Link>

              <Link to="/settings" className={itemClass}>
                <Settings size={17} />
                Account Settings
              </Link>

              <button
                onClick={() => {
                  setAccountOpen(false)
                  onLogout()
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}