import { Link } from 'react-router-dom'
import {
  Layers,
  FolderOpen,
  UserRound,
  Settings,
  ArrowRight,
  UploadCloud,
} from 'lucide-react'

export default function Dashboard({ user }) {
  const cards = [
    {
      title: 'BSIT Projects',
      description: 'Browse web, mobile, IoT, and capstone projects by BSIT students.',
      icon: FolderOpen,
      path: '/projects',
    },
    {
      title: 'BSIT Students',
      description: 'Meet the student developers behind the projects.',
      icon: UserRound,
      path: '/students',
    },
    {
      title: 'Tech Stack',
      description: 'See the languages, frameworks, and tools used in projects.',
      icon: Layers,
      path: '/technologies',
    },
    {
      title: 'Account Settings',
      description: 'Manage your profile and account preferences.',
      icon: Settings,
      path: '/settings',
    },
  ]

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <section className="tech-hero rounded-2xl p-8 text-white sm:p-10">
        <p className="tech-heading text-sm font-bold tracking-widest text-accent-400">
          {'> PUP CALAUAN · BSIT PROJECT SHOWCASE'}
        </p>
        <h1 className="tech-heading mt-4 text-3xl font-bold sm:text-4xl">
          Welcome, {user.full_name}!
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-white/75">
          Showcase your BSIT projects, discover what your fellow students are
          building, and see the technologies used across the program.
        </p>

        <Link
          to="/upload-project"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-3 text-sm font-bold text-[#4A0000] transition hover:bg-[#E8C95A]"
        >
          <UploadCloud size={18} />
          Showcase a Project
        </Link>
      </section>

      <div className="mb-5 mt-10">
        <h2 className="tech-heading text-2xl font-bold">Your Workspace</h2>
        <p className="mt-1 text-sm text-stone-500">
          Quick access to the BSIT showcase features.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.title}
              to={card.path}
              className="tech-card group rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#800000]/10 text-[#800000] dark:text-accent-400">
                <Icon size={24} />
              </div>
              <h3 className="mt-5 font-bold">{card.title}</h3>
              <p className="mt-2 text-sm leading-6 text-stone-500">
                {card.description}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#800000] dark:text-[#F5D76E]">
                Open{' '}
                <ArrowRight size={16} className="transition group-hover:translate-x-1" />
              </span>
            </Link>
          )
        })}
      </div>
    </main>
  )
}