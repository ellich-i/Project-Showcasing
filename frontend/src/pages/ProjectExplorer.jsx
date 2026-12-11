import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Plus } from 'lucide-react'
import { apiGet, fileUrl } from '../api'
import { CATEGORIES, PROJECT_TYPES, projectTeam, projectTypeLabel } from '../data/projectLabels'

const AUTHOR_TABS = [
  { value: 'all', label: 'All' },
  { value: 'students', label: 'Students' },
  { value: 'teachers', label: 'Teachers / Professors' },
]

// Make the API data easy to use
function normalize(p) {
  const team = projectTeam(p.team_members || [])

  return {
    id: p.id,
    title: p.title || 'Untitled project',
    description: p.description || '',
    category: p.category || '',
    tech: p.technologies || [],
    cover: fileUrl(p.cover_image),
    student: p.student_name || 'Former member',
    projectType: p.project_type || '',
    authorRole: p.author_role || '',
    team,
  }
}

export default function ProjectExplorer() {
  const [searchParams] = useSearchParams()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState(searchParams.get('tech') || '')

  const [category, setCategory] = useState('all')
  const [projectType, setProjectType] = useState('all')
  const [author, setAuthor] = useState('all')

  // Reload from the backend whenever the author tab changes
  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    const url =
      author === 'all' ? '/api/projects' : `/api/projects?author=${author}`

    apiGet(url)
      .then((data) => {
        const list = Array.isArray(data) ? data : data.projects || []
        if (active) setProjects(list.map(normalize))
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [author])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return projects.filter((p) => {
      const matchesCategory = category === 'all' || p.category === category
      const matchesType = projectType === 'all' || p.projectType === projectType
      const text = [p.title, p.description, p.student, p.category, ...p.tech, ...p.team.names]
        .join(' ')
        .toLowerCase()
      return matchesCategory && matchesType && (!q || text.includes(q))
    })
  }, [projects, query, category, projectType])

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <header className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-[#510000] to-[#800000] p-8 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Project Explorer</h1>
          <p className="mt-2 text-white/80">
            Browse and search BSIT student projects.
          </p>
        </div>

        <Link
          to="/upload-project"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#F5D76E] px-5 py-3 text-sm font-bold text-[#510000] hover:bg-[#f0cd55]"
        >
          <Plus size={18} /> Add project
        </Link>
      </header>

      {/* Who made it */}
      <div className="mt-6 flex w-fit gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1 dark:border-stone-800 dark:bg-stone-900">
        {AUTHOR_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setAuthor(tab.value)}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition ${author === tab.value
              ? 'bg-[#800000] text-white shadow-sm'
              : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <section className="mt-4 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, tech, or author..."
            className="w-full rounded-xl border border-stone-300 bg-white py-3 pl-10 pr-4 text-stone-900 outline-none focus:border-[#800000] dark:border-stone-700 dark:bg-stone-900 dark:text-white"
          />
        </div>

        <select
          value={projectType}
          onChange={(e) => setProjectType(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-white"
        >
          <option value="all">All project types</option>
          {PROJECT_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-white"
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </section>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-10 text-center opacity-70">Loading projects...</p>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 p-10 text-center">
          <p className="opacity-70">No projects found.</p>
          <Link
            to="/upload-project"
            className="mt-3 inline-block font-bold text-[#800000] dark:text-[#F5D76E]"
          >
            Be the first to add one
          </Link>
        </div>
      ) : (
        <section className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <Link
              key={p.id}
              to={`/projects/${p.id}`}
              className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-[#800000] hover:shadow-lg dark:border-stone-800 dark:bg-stone-900"
            >
              {p.cover && (
                <img
                  src={p.cover}
                  alt={p.title}
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
              )}

              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  {p.category && (
                    <p className="text-xs font-bold uppercase tracking-widest text-[#800000] dark:text-[#F5D76E]">
                      {p.category}
                    </p>
                  )}
                  {p.projectType && (
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-200">
                      {projectTypeLabel(p.projectType)}
                    </span>
                  )}
                </div>

                <h2 className="mt-1 text-lg font-extrabold">{p.title}</h2>

                {p.student && (
                  <p className="mt-1 text-sm opacity-70">                  by {p.student}
                    {p.authorRole && p.authorRole !== 'student' ? ' · Faculty' : ''}</p>
                )}

                {p.team.names.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      Collaborators: {p.team.names.join(', ')}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {p.team.roles.map((role) => (
                        <span
                          key={role}
                          className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-200"
                        >
                          {role === 'student' ? 'Students' : 'Teachers / Professors'}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <p className="mt-3 line-clamp-3 text-sm opacity-80">
                  {p.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {p.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-[#800000]/10 px-3 py-1 text-xs font-semibold text-[#800000] dark:bg-[#F5D76E]/15 dark:text-[#F5D76E]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </section>
      )}
    </main>
  )
}