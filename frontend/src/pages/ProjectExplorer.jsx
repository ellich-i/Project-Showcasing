import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { apiGet } from '../api'

const SAMPLE_PROJECTS = [
  {
    id: 1,
    title: 'Barangay Records System',
    description: 'A web app for managing barangay resident records.',
    tech: ['React', 'Node.js', 'PostgreSQL'],
    year: 3,
    section: 'A',
    student: 'Sample Student',
  },
  {
    id: 2,
    title: 'Campus Event Tracker',
    description: 'Track school events and attendance in one place.',
    tech: ['Laravel', 'MySQL'],
    year: 2,
    section: 'B',
    student: 'Sample Student',
  },
]

// Make different API shapes look the same
function normalize(p) {
  return {
    id: p.id,
    title: p.title || p.name || 'Untitled project',
    description: p.description || p.summary || '',
    tech: p.tech || p.technologies || p.tags || [],
    year: Number(p.year || p.year_level || 0),
    section: p.section || '',
    student: p.student || p.student_name || p.author || p.owner_name || '',
  }
}

export default function ProjectExplorer() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [usingSample, setUsingSample] = useState(false)
  const [query, setQuery] = useState('')
  const [year, setYear] = useState('all')

  useEffect(() => {
    let active = true

    apiGet('/projects')
      .then((data) => {
        const list = Array.isArray(data) ? data : data.projects || []
        if (active) setProjects(list.map(normalize))
      })
      .catch(() => {
        if (active) {
          setProjects(SAMPLE_PROJECTS)
          setUsingSample(true)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return projects.filter((p) => {
      const matchesYear = year === 'all' || p.year === Number(year)
      const text = [p.title, p.description, p.student, ...(p.tech || [])]
        .join(' ')
        .toLowerCase()
      return matchesYear && (!q || text.includes(q))
    })
  }, [projects, query, year])

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <header className="rounded-2xl bg-gradient-to-r from-[#1b1464] via-[#6d28d9] to-[#c026d3] p-8 text-white">
        <h1 className="text-3xl font-bold">Project Explorer</h1>
        <p className="mt-2 text-white/80">
          Browse and search BSIT student projects.
        </p>
      </header>

      <section className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, tech, or student..."
            className="w-full rounded-xl border border-violet-300 bg-white py-3 pl-10 pr-4 text-slate-900 outline-none focus:border-violet-600 dark:border-violet-900 dark:bg-[#0f0c29] dark:text-white"
          />
        </div>

        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="rounded-xl border border-violet-300 bg-white px-4 py-3 text-slate-900 dark:border-violet-900 dark:bg-[#0f0c29] dark:text-white"
        >
          <option value="all">All years</option>
          <option value="1">1st year</option>
          <option value="2">2nd year</option>
          <option value="3">3rd year</option>
          <option value="4">4th year</option>
        </select>
      </section>

      {usingSample && (
        <p className="mt-4 rounded-lg bg-amber-100 p-3 text-sm text-amber-800">
          Couldn't reach the API, so you're seeing sample projects.
        </p>
      )}

      {loading ? (
        <p className="mt-10 text-center opacity-70">Loading projects...</p>
      ) : filtered.length === 0 ? (
        <p className="mt-10 text-center opacity-70">No projects found.</p>
      ) : (
        <section className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <Link
              key={p.id}
              to={`/projects/${p.id}`}
              className="rounded-2xl border border-violet-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-fuchsia-500 hover:shadow-lg dark:border-violet-900 dark:bg-[#0f0c29]"
            >
              <h2 className="text-lg font-semibold text-[#1b1464] dark:text-violet-200">
                {p.title}
              </h2>

              {p.student && (
                <p className="mt-1 text-sm opacity-70">
                  {p.student}
                  {p.year ? ` · Year ${p.year}` : ''}
                  {p.section ? `-${p.section}` : ''}
                </p>
              )}

              <p className="mt-3 line-clamp-3 text-sm opacity-80">
                {p.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {(p.tech || []).map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-700 dark:bg-violet-900/50 dark:text-violet-200"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </section>
      )}
    </main>
  )
}