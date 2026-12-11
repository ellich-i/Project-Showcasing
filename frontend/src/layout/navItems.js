import {
  LayoutDashboard,
  ShieldCheck,
  FolderOpen,
  Users,
  Layers,
  UploadCloud,
  FolderHeart,
  Bookmark,
  Settings,
  Info,
  ClipboardCheck,
} from 'lucide-react'

// Builds the sidebar groups. Admins get an extra "Admin" shortcut.
export function getNavGroups(user) {
  const isAdmin = user?.role === 'admin'

  const groups = [
    {
      label: 'Main',
      items: [
        {
          name: isAdmin ? 'Admin Dashboard' : 'Dashboard',
          path: isAdmin ? '/admin/dashboard' : '/dashboard',
          icon: isAdmin ? ShieldCheck : LayoutDashboard,
        },
      ],
    },
    {
      label: 'Showcase',
      items: [
        { name: 'Projects', path: '/projects', icon: FolderOpen },
        { name: 'Saved', path: '/saved', icon: Bookmark },
        { name: 'Students', path: '/students', icon: Users },
        { name: 'Tech Stack', path: '/technologies', icon: Layers },
      ],
    },
    {
      label: 'My Work',
      items: [
        { name: 'Showcase a Project', path: '/upload-project', icon: UploadCloud },
        { name: 'My Submissions', path: '/my-projects', icon: FolderHeart },
      ],
    },
    {
      label: 'Account',
      items: [
        { name: 'Settings', path: '/settings', icon: Settings },
        { name: 'About', path: '/about', icon: Info },
      ],
    },
  ]
  // Teachers can review projects too
  if (user?.role === 'teacher') {
    groups[0].items.push({ name: 'Review Projects', path: '/review', icon: ClipboardCheck })
  }
  // Admins manage the platform, so they don't get the "My Work" group
  return isAdmin ? groups.filter((group) => group.label !== 'My Work') : groups
}

// Used by the top bar to show the page title.
export function getPageTitle(pathname) {
  if (pathname.startsWith('/review')) return 'Review Projects'
  if (pathname.startsWith('/admin')) return 'Admin Dashboard'
  if (pathname.startsWith('/saved')) return 'Saved Projects'
  if (pathname.startsWith('/projects/')) return 'Project Details'
  if (pathname.startsWith('/projects')) return 'Projects'
  if (pathname.startsWith('/students/')) return 'Student Profile'
  if (pathname.startsWith('/students')) return 'Students'
  if (pathname.startsWith('/technologies')) return 'Tech Stack'
  if (pathname.startsWith('/upload-project')) return 'Showcase a Project'
  if (pathname.startsWith('/my-projects')) return 'My Submissions'
  if (pathname.startsWith('/settings')) return 'Account Settings'
  if (pathname.startsWith('/about')) return 'About'
  return 'Dashboard'
}