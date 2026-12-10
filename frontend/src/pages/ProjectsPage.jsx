
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  FolderOpen,
  ExternalLink,
} from 'lucide-react'

const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

function imageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${API_BASE}${path}`
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadProjects() {
      try {
        const response = await fetch(
          `${API_BASE}/api/projects`,
          { credentials: 'include' }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.message || 'Unable to load projects.'
          )
        }

        if (active) {
          setProjects(data.projects || [])
        }
      } catch (err) {
        if (active) {
          setError(
            err.message === 'Failed to fetch'
              ? 'Cannot connect to the backend. Please check your server.'
              : err.message
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProjects()

    return () => {
      active = false
    }
  }, [])

  const categories = [
    'All',
    ...new Set(
      projects
        .map((project) => project.category)
        .filter(Boolean)
    ),
  ]

  const filteredProjects = projects.filter((project) => {
    const term = search.toLowerCase()

    const matchesSearch =
      project.title?.toLowerCase().includes(term) ||
      project.description?.toLowerCase().includes(term) ||
      project.student_name?.toLowerCase().includes(term) ||
      (project.technologies || [])
        .join(' ')
        .toLowerCase()
        .includes(term) ||
      (project.team_members || [])
        .join(' ')
        .toLowerCase()
        .includes(term)

    const matchesCategory =
      category === 'All' ||
      project.category === category

    return matchesSearch && matchesCategory
  })

  return (
    <main className="min-h-screen bg-[#fffaf0] px-4 py-10 text-stone-900 dark:bg-[#180909] dark:text-white sm:px-6">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-bold tracking-widest text-[#800000] dark:text-[#F5D76E]">
              PUP CALAUAN CAMPUS
            </p>

            <h1 className="mt-2 text-4xl font-black">
              Project Showcase
            </h1>

            <p className="mt-2 text-stone-500 dark:text-stone-400">
              Explore projects submitted by our student community.
            </p>
          </div>

          <Link
            to="/upload-project"
            className="rounded-xl bg-[#800000] px-5 py-3 font-bold text-white transition hover:bg-[#600000]"
          >
            + Upload Project
          </Link>
        </div>

        {/* Search and Filter */}
        <div className="mb-8 grid gap-4 md:grid-cols-[1fr_230px]">
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
              size={19}
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects, students, or technologies..."
              className="w-full rounded-xl border border-stone-300 bg-white py-3 pl-11 pr-4 outline-none focus:border-[#800000] dark:border-white/10 dark:bg-[#2b1717]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-stone-300 bg-white px-4 py-3 outline-none focus:border-[#800000] dark:border-white/10 dark:bg-[#2b1717]"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="py-16 text-center text-stone-500">
            Loading projects...
          </div>
        ) : filteredProjects.length === 0 ? (

          /* Empty State */
          <div className="rounded-2xl border border-dashed border-stone-300 p-12 text-center dark:border-white/20">
            <FolderOpen
              className="mx-auto mb-4 text-stone-400"
              size={42}
            />

            <h2 className="text-xl font-bold">
              No projects found
            </h2>

            <p className="mt-2 text-sm text-stone-500">
              {projects.length === 0
                ? 'Approved student projects will appear here.'
                : 'Try another search term or category.'}
            </p>
          </div>

        ) : (

          /* Project Cards */
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="overflow-hidden rounded-2xl border border-[#800000]/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-[#2b1717]"
              >
                {/* Cover Image */}
                {project.cover_image ? (
                  <img
                    src={imageUrl(project.cover_image)}
                    alt={`${project.title} cover`}
                    className="h-52 w-full bg-stone-100 object-cover dark:bg-black/20"
                  />
                ) : (
                  <div className="grid h-52 place-items-center bg-[#800000]/5 text-[#800000] dark:bg-white/5 dark:text-[#F5D76E]">
                    <FolderOpen size={45} />
                  </div>
                )}

                <div className="p-5">

                  {/* Category */}
                  {project.category && (
                    <span className="rounded-full bg-[#800000]/10 px-3 py-1 text-xs font-bold text-[#800000] dark:bg-[#F5D76E]/10 dark:text-[#F5D76E]">
                      {project.category}
                    </span>
                  )}

                  {/* Title */}
                  <h2 className="mt-4 text-xl font-extrabold">
                    {project.title}
                  </h2>

                  {/* Description */}
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-stone-500 dark:text-stone-400">
                    {project.description}
                  </p>

                  {/* Student */}
                  <p className="mt-4 text-xs font-semibold text-stone-500 dark:text-stone-400">
                    Submitted by {project.student_name || 'Student'}
                  </p>

                  {/* Technologies */}
                  {Array.isArray(project.technologies) &&
                    project.technologies.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {project.technologies.map((technology) => (
                          <span
                            key={technology}
                            className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs text-stone-600 dark:bg-white/10 dark:text-stone-300"
                          >
                            {technology}
                          </span>
                        ))}
                      </div>
                    )}

                  {/* Project Links */}
                  <div className="mt-5 flex flex-wrap gap-3 border-t border-stone-100 pt-4 dark:border-white/10">

                    {project.project_url && (
                      <a
                        href={project.project_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-bold text-[#800000] hover:underline dark:text-[#F5D76E]"
                      >
                        <ExternalLink size={15} />
                        Live Project
                      </a>
                    )}

                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-bold text-[#800000] hover:underline dark:text-[#F5D76E]"
                      >
                        <ExternalLink size={15} />
                        GitHub
                      </a>
                    )}

                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
