
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Search,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  Settings,
} from 'lucide-react'

import ThemeToggle from './ThemeToggle'

const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

const PUP_LOGO =
  'https://www.pup.edu.ph/resources/images/logo200.png'

const links = [
  { name: 'Dashboard', path: '/dashboard' },
  { name: 'Projects', path: '/projects' },
  { name: 'Students', path: '/students' },
  { name: 'Technologies', path: '/technologies' },
  { name: 'About', path: '/about' },
]

export default function Navbar({ user, onLogout }) {
  const [open, setOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)

  const location = useLocation()

  const avatarUrl =
    user?.avatar_url && !avatarFailed
      ? `${API_BASE}${user.avatar_url}`
      : null

  function closeMenus() {
    setOpen(false)
    setAccountOpen(false)
  }

  function Avatar() {
    return (
      <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-[#D4AF37] bg-[#800000] text-sm font-bold text-white">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Profile"
            className="h-full w-full object-cover"
            onError={() => setAvatarFailed(true)}
          />
        ) : (
          user?.full_name?.charAt(0)?.toUpperCase() || 'U'
        )}
      </span>
    )
  }

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : '/dashboard'

  return (
    <header className="sticky top-0 z-50 border-b-4 border-[#D4AF37] bg-white shadow-sm dark:bg-slate-950">

      <div className="bg-[#800000] px-4 py-1 text-center text-xs font-semibold tracking-wide text-white">
        POLYTECHNIC UNIVERSITY OF THE PHILIPPINES
      </div>

      <nav className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">

        <Link
          to="/dashboard"
          onClick={closeMenus}
          className="flex min-w-0 items-center gap-3"
        >
          <img
            src={PUP_LOGO}
            alt="PUP Logo"
            className="h-12 w-12 shrink-0 object-contain"
          />

          <span>
            <span className="block text-base font-extrabold text-[#800000] dark:text-white">
              PUP CALAUAN
            </span>

            <span className="block text-xs text-slate-500">
              Student Project Showcase
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <ul className="hidden items-center gap-5 lg:flex">
          {links.map((link) => {
            const path =
              link.path === '/dashboard'
                ? dashboardPath
                : link.path

            return (
              <li key={link.name}>
                <Link
                  to={path}
                  className={`text-sm font-semibold transition ${
                    location.pathname === path
                      ? 'text-[#800000] dark:text-[#F5D76E]'
                      : 'text-slate-600 hover:text-[#800000] dark:text-slate-300'
                  }`}
                >
                  {user.role === 'admin' && link.name === 'Dashboard'
                    ? 'Dashboard'
                    : link.name}
                </Link>
              </li>
            )
          })}
        </ul>

        {/* Right side */}
        <div className="flex shrink-0 items-center gap-2">

          <Link
            to="/projects"
            aria-label="Search projects"
            className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Search size={18} />
          </Link>

          <ThemeToggle />

          {/* Desktop account dropdown */}
          <div className="relative hidden sm:block">

            <button
              type="button"
              onClick={() => setAccountOpen(!accountOpen)}
              aria-label="Open account menu"
              aria-expanded={accountOpen}
              className="flex items-center gap-2 rounded-full p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Avatar />
              <ChevronDown size={16} />
            </button>

            {accountOpen && (
              <div className="absolute right-0 top-12 z-[60] w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">

                <div className="border-b border-slate-100 px-3 py-3 dark:border-slate-800">
                  <p className="truncate text-sm font-bold">
                    {user.full_name}
                  </p>

                  <p className="truncate text-xs text-slate-500">
                    {user.email}
                  </p>

                  <span className="mt-2 inline-block rounded-full bg-[#800000]/10 px-2 py-1 text-xs font-semibold capitalize text-[#800000] dark:text-[#F5D76E]">
                    {user.role}
                  </span>
                </div>

                <Link
                  to={dashboardPath}
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {user.role === 'admin'
                    ? <ShieldCheck size={17} />
                    : <LayoutDashboard size={17} />}
                  Dashboard
                </Link>

                <Link
                  to="/settings"
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Settings size={17} />
                  Account Settings
                </Link>

                <button
                  onClick={() => {
                    closeMenus()
                    onLogout()
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile navigation */}
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-950 lg:hidden">

          <div className="mb-3 flex items-center gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <Avatar />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{user.full_name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>

          <ul className="space-y-1">
            {links.map((link) => {
              const path =
                link.path === '/dashboard'
                  ? dashboardPath
                  : link.path

              return (
                <li key={link.name}>
                  <Link
                    to={path}
                    onClick={closeMenus}
                    className="block rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {link.name}
                  </Link>
                </li>
              )
            })}

            <li>
              <Link
                to="/settings"
                onClick={closeMenus}
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Settings size={17} />
                Account Settings
              </Link>
            </li>

            <li>
              <button
                onClick={() => {
                  closeMenus()
                  onLogout()
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut size={17} />
                Logout
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  )
}
