import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

import Sidebar from './Sidebar'
import Topbar from './Topbar'
import Footer from '../components/Footer'

export default function AppLayout({ user, onLogout, children }) {
  const { pathname } = useLocation()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('sidebar-collapsed') === 'true'
    } catch {
      return false
    }
  })

  // Remember if the sidebar was collapsed
  useEffect(() => {
    try {
      localStorage.setItem('sidebar-collapsed', String(collapsed))
    } catch {
      /* ignore */
    }
  }, [collapsed])

  // Close the mobile menu when the page changes
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  return (
    <div className="min-h-screen bg-app text-ink">
      <Sidebar
        user={user}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={onLogout}
      />

      <div
                className={`app-content flex min-h-screen flex-col ${
          collapsed ? 'is-slim' : ''
        }`}
      >
        <Topbar
          user={user}
          onOpenMobile={() => setMobileOpen(true)}
          onLogout={onLogout}
        />

        <div className="min-w-0 flex-1">{children}</div>

        <Footer />
      </div>
    </div>
  )
}