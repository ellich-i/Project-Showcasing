
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderOpen,
  UserRound,
  Settings,
  ArrowRight,
} from 'lucide-react'

export default function Dashboard({ user }) {
  const cards = [
    {
      title: 'Explore Projects',
      description: 'Discover projects shared on the platform.',
      icon: FolderOpen,
      path: '/projects',
    },
    {
      title: 'Student Community',
      description: 'Explore the student showcase community.',
      icon: UserRound,
      path: '/students',
    },
    {
      title: 'Technologies',
      description: 'Explore technologies used in projects.',
      icon: LayoutDashboard,
      path: '/technologies',
    },
    {
      title: 'Account Settings',
      description: 'Manage your account preferences.',
      icon: Settings,
      path: '/settings',
    },
  ]

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <section className="rounded-2xl bg-[#800000] p-8 text-white sm:p-10">
        <p className="text-sm font-bold tracking-widest text-[#F5D76E]">
          PUP CALAUAN STUDENT PORTAL
        </p>
        <h1 className="mt-4 text-3xl font-black sm:text-4xl">
          Welcome, {user.full_name}!
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-white/75">
          Access your student showcase portal and explore projects,
          technologies, and the academic community.
        </p>
      </section>

      <div className="mb-5 mt-10">
        <h2 className="text-2xl font-extrabold">Your Workspace</h2>
        <p className="mt-1 text-sm text-slate-500">
          Quick access to platform features.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.title}
              to={card.path}
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-[#800000]/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#800000]/10 text-[#800000] dark:text-[#F5D76E]">
                <Icon size={24} />
              </div>
              <h3 className="mt-5 font-bold">{card.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {card.description}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#800000] dark:text-[#F5D76E]">
                Open <ArrowRight size={16} className="transition group-hover:translate-x-1" />
              </span>
            </Link>
          )
        })}
      </div>
    </main>
  )
}
