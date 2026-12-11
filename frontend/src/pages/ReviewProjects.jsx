import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ClipboardCheck, FolderOpen } from 'lucide-react'
import { apiGet } from '../api'
import { projectTypeLabel } from '../data/projectLabels'

export default function ReviewProjects({ user }) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const allowed = ['teacher', 'admin'].includes(user?.role)

  useEffect(() => {
    if (!allowed) return
    let active = true

    apiGet('/api/projects/admin/all')
      .then((data) => {
        if (!active) return
        const pending = (data.projects || []).filter(
          (p) => p.status === 'pending' && String(p.user_id) !== String(user.id)
        )
        setProjects(pending)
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
  }, [allowed, user?.id])

  if (!allowed) return <Navigate to="/dashboard" replace />

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <header className="rounded-2xl bg-gradient-to-r from-[#510000] to-[#800000] p-8 text-white">
        <h1 className="flex items-center gap-3 text-3xl font-bold">
          <ClipboardCheck size={28} /> Review Projects
        </h1>
        <p className="mt-2 text-white/80">
          {loading
            ? 'Loading submissions...'
            : `${projects.length} project${projects.length === 1 ? '' : 's'} waiting for review.`}
        </p>
      </header>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {!loading && projects.length === 0 && !error ? (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 p-10 text-center">
          <FolderOpen size={32} className="mx-auto opacity-40" />
          <p className="mt-3 font-semibold">Nothing to review right now</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {projects.map((p) => (
            <li
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold">{p.title}</h2>
                <p className="mt-1 text-sm text-stone-500">
                  by {p.student_name || 'Former member'}
                  {p.project_type ? ` · ${projectTypeLabel(p.project_type)}` : ''}
                  {p.category ? ` · ${p.category}` : ''}
                </p>
              </div>

              <Link
                to={`/projects/${p.id}`}
                className="rounded-lg bg-[#800000] px-4 py-2 text-sm font-bold text-white hover:bg-[#6b0000]"
              >
                View & review
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}