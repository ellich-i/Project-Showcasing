import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Search } from 'lucide-react'
import { apiGet } from '../api'
import { CATEGORIES, PROJECT_TYPES } from '../data/projectLabels'
import { normalizeProject } from '../data/normalizeProject'
import ProjectListCard from '../components/ProjectListCard'

const YEAR_LEVELS = [
  { value: '1', label: '1st Year' },
  { value: '2', label: '2nd Year' },
  { value: '3', label: '3rd Year' },
  { value: '4', label: '4th Year' },
]

const selectClass =
  'rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-white'

export default function SavedProjects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [query, setQuery] = useState('')
  const [yearLevel, setYearLevel] = useState('all')
  const [category, setCategory] = useState('all')
  const [projectType, setProjectType] = useState('all')

  useEffect(() => {
    let active = true

    apiGet('/api/projects/saved')
      .then((data) => {
        if (active) setProjects((data.projects || []).map(normalizeProject))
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
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return projects.filter((p) => {
      const matchesYear = yearLevel === 'all' || String(p.yearLevel) === yearLevel
      const matchesCategory = category === 'all' || p.category === category
      const matchesType = projectType === 'all' || p.projectType === projectType
      const text = [p.title, p.description, p.student, p.category, ...p.tech, ...p.team.names]
        .join(' ')
        .toLowerCase()

      return matchesYear && matchesCategory && matchesType && (!q || text.includes(q))
    })
  }, [projects, query, yearLevel, category, projectType])

  const hasFilters =
    query.trim() !== '' || yearLevel !== 'all' || category !== 'all' || projectType !== 'all'

  function clearFilters() {
    setQuery('')
    setYearLevel('all')
    setCategory('all')
    setProjectType('all')
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <header className="rounded-2xl bg-gradient-to-r from-[#510000] to-[#800000] p-8 text-white">
        <h1 className="flex items-center gap-3 text-3xl font-bold">
          <Bookmark size={28} /> Saved Projects
        </h1>
        <p className="mt-2 text-white/80">
          {loading
            ? 'Loading your saved projects...'
            : `${projects.length} saved ${projects.length === 1 ? 'project' : 'projects'}. Tap the bookmark on any project to save it here.`}
        </p>
      </header>

      <section className="mt-6 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your saved projects..."
            className="w-full rounded-xl border border-stone-300 bg-white py-3 pl-10 pr-4 text-stone-900 outline-none focus:border-[#800000] dark:border-stone-700 dark:bg-stone-900 dark:text-white"
          />
        </div>

        <select
          value={yearLevel}
          onChange={(e) => setYearLevel(e.target.value)}
          className={selectClass}
          aria-label="Filter by year level"
        >
          <option value="all">All year levels</option>
          {YEAR_LEVELS.map((y) => (
            <option key={y.value} value={y.value}>
              {y.label}
            </option>
          ))}
        </select>

        <select
          value={projectType}
          onChange={(e) => setProjectType(e.target.value)}
          className={selectClass}
          aria-label="Filter by project type"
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
          className={selectClass}
          aria-label="Filter by category"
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
        <p className="mt-10 text-center opacity-70">Loading saved projects...</p>
      ) : projects.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 p-10 text-center">
          <Bookmark size={32} className="mx-auto opacity-40" />
          <p className="mt-3 font-semibold">Nothing saved yet</p>
          <p className="mt-1 text-sm opacity-70">
            Tap the bookmark icon on a project to keep it here.
          </p>
          <Link
            to="/projects"
            className="mt-4 inline-block font-bold text-[#800000] dark:text-[#F5D76E]"
          >
            Browse projects
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 p-10 text-center">
          <p className="opacity-70">No saved projects match your search.</p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 font-bold text-[#800000] dark:text-[#F5D76E]"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <section className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProjectListCard key={p.id} p={p} />
          ))}
        </section>
      )}
    </main>
  )
}
