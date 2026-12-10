import { Link, useLocation } from 'react-router-dom'
import { LogOut, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { getNavGroups } from './navItems'

const PUP_LOGO = 'https://www.pup.edu.ph/resources/images/logo200.png'

export default function Sidebar({
  user,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onLogout,
}) {
  const { pathname } = useLocation()
  const groups = getNavGroups(user)

  function isActive(path) {
    return pathname === path || pathname.startsWith(path + '/')
  }

  return (
    <>
      {/* Dark overlay behind the sidebar on mobile */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Layout rules for .app-sidebar live in index.css */}
      <aside
        className={`app-sidebar ${collapsed ? 'is-slim' : ''} ${
          mobileOpen ? 'is-open' : ''
        }`}
      >
        {/* Brand */}
        <div className="sb-brand flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-4">
          <img
            src={PUP_LOGO}
            alt="PUP Logo"
            className="h-10 w-10 shrink-0 object-contain"
          />

          <div className="sb-label min-w-0 flex-1">
            <p className="truncate text-sm font-extrabold tracking-wide">
              PUP CALAUAN
            </p>
            <p className="truncate text-xs text-[#f3d77a]">
              BSIT Project Showcase
            </p>
          </div>

          <button
            onClick={onCloseMobile}
            aria-label="Close menu"
            className="sb-close grid h-8 w-8 place-items-center rounded-lg text-white/70 hover:bg-white/10"
          >
            <X size={18} />
          </button>
        </div>

        {/* Links */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="sb-label mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f3d77a]/80">
                {group.label}
              </p>

              {/* Small divider line shown only when collapsed */}
              <div className="sb-divider mx-3 mb-2 border-t border-white/10" />

              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = isActive(item.path)
                  const Icon = item.icon

                  return (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        onClick={onCloseMobile}
                        title={item.name}
                        aria-current={active ? 'page' : undefined}
                        className={`sb-link group flex items-center gap-3 rounded-lg border-l-4 px-3 py-2.5 text-sm font-semibold transition ${
                          active
                            ? 'border-[#ecc44f] bg-white/15 text-white'
                            : 'border-transparent text-white/75 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <Icon
                          size={19}
                          className={`shrink-0 ${
                            active
                              ? 'text-[#ecc44f]'
                              : 'text-white/60 group-hover:text-[#f3d77a]'
                          }`}
                        />
                        <span className="sb-label">{item.name}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom: collapse + logout */}
        <div className="shrink-0 space-y-1 border-t border-white/10 p-3">
          <button
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="sb-collapse w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
            <span className="sb-label">Collapse</span>
          </button>

          <button
            onClick={onLogout}
            title="Logout"
            className="sb-link flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-500/15 hover:text-red-100"
          >
            <LogOut size={19} className="shrink-0" />
            <span className="sb-label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}