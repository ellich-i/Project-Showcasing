import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus, Pencil, Trash2, X, CheckCircle2, Clock, XCircle,
} from 'lucide-react'
import { apiGet, apiDelete, apiSendForm } from '../api'
import { CATEGORIES, PROJECT_TYPES, TECHNOLOGY_SUGGESTIONS, projectTypeLabel } from '../data/projectLabels'
import SuggestionInput from '../components/SuggestionInput'
import ContributorPicker from '../components/ContributorPicker'

const STATUS = {
  approved: {
    label: 'Approved',
    Icon: CheckCircle2,
    cls: 'bg-green-100 text-green-700',
  },
  pending: {
    label: 'Pending review',
    Icon: Clock,
    cls: 'bg-amber-100 text-amber-700',
  },
  rejected: {
    label: 'Rejected',
    Icon: XCircle,
    cls: 'bg-red-100 text-red-700',
  },
}

const inputClass =
  'mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 outline-none focus:border-[#800000] dark:border-stone-700 dark:bg-stone-900 dark:text-white'

export default function MySubmissions() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  async function loadProjects() {
    try {
      const data = await apiGet('/api/projects/mine')
      setProjects(data.projects || [])
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProjects()
  }, [])

  function handleSaved() {
    setEditing(null)
    setMessage('Project updated!')
    loadProjects()
  }

  function handleDeleted() {
    setDeleting(null)
    setMessage('Project deleted.')
    loadProjects()
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">My Submissions</h1>
          <p className="mt-1 text-stone-500">
            Check the review status of your projects, and edit or delete them.
          </p>
        </div>

        <Link
          to="/upload-project"
          className="inline-flex items-center gap-2 rounded-lg bg-[#800000] px-5 py-3 text-sm font-bold text-white hover:bg-[#6b0000]"
        >
          <Plus size={18} /> Add project
        </Link>
      </div>

      {message && (
        <p className="mt-4 rounded-lg bg-green-100 p-3 text-sm text-green-800">
          {message}
        </p>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-10 text-center text-stone-500">Loading your projects...</p>
      ) : projects.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 p-10 text-center">
          <p className="text-stone-500">You haven't submitted any project yet.</p>
          <Link
            to="/upload-project"
            className="mt-4 inline-block font-bold text-[#800000] dark:text-[#F5D76E]"
          >
            Submit your first project
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {projects.map((p) => {
            const status = STATUS[p.status] || STATUS.pending
            const StatusIcon = status.Icon

            return (
              <li
                key={p.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="text-lg font-extrabold">{p.title}</h2>

                    {(p.project_type || p.category) && (
                      <p className="mt-1 text-sm text-stone-500">
                        {[projectTypeLabel(p.project_type), p.category]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}

                    <span
                      className={`mt-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${status.cls}`}
                    >
                      <StatusIcon size={14} /> {status.label}
                    </span>

                    {p.status === 'rejected' && p.rejection_reason && (
                      <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                        <span className="font-bold">Reason: </span>
                        {p.rejection_reason}
                        <span className="mt-1 block text-xs text-red-600">
                          Edit the project and save it to send it for review again.
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-2 text-sm font-bold hover:border-[#800000] dark:border-stone-700"
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {editing && (
        <EditModal
          project={editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}

      {deleting && (
        <DeleteModal
          project={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={handleDeleted}
        />
      )}
    </main>
  )
}

function EditModal({ project, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: project.title || '',
    description: project.description || '',
    category: CATEGORIES.includes(project.category) ? project.category : '',
    project_type: project.project_type || '',
    technologies: (project.technologies || []).join(', '),
    project_url: project.project_url || '',
    github_url: project.github_url || '',
  })
  const [contributors, setContributors] = useState(project.contributors || [])
  const [coverFile, setCoverFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function change(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const data = new FormData()
    Object.entries(form).forEach(([key, value]) => data.append(key, value))
    data.append('contributor_ids', JSON.stringify(contributors.map((p) => p.id)))
    if (coverFile) data.append('cover_image', coverFile)

    try {
      await apiSendForm(`/api/projects/${project.id}`, 'PATCH', data)
      onSaved()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 p-4">
      <div className="my-8 w-full max-w-lg rounded-2xl bg-white p-6 text-stone-900 dark:bg-stone-900 dark:text-white">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold">Edit project</h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <label className="block text-sm font-semibold">
            Title
            <input name="title" value={form.title} onChange={change} required className={inputClass} />
          </label>

          <label className="block text-sm font-semibold">
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={change}
              required
              rows={4}
              className={inputClass}
            />
          </label>

          <label className="block text-sm font-semibold">
            Project type
            <select
              name="project_type"
              value={form.project_type}
              onChange={change}
              required
              className={inputClass}
            >
              <option value="">What kind of work is this?</option>
              {PROJECT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-semibold">
            Category
            <select
              name="category"
              value={form.category}
              onChange={change}
              className={inputClass}
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-semibold">
            Technologies (separate with commas)
            <SuggestionInput
              value={form.technologies}
              onChange={(technologies) => setForm((prev) => ({ ...prev, technologies }))}
              options={TECHNOLOGY_SUGGESTIONS}
              placeholder="React, Node.js, PostgreSQL"
              className={inputClass}
            />
          </label>

          <div className="block text-sm font-semibold">
            Collaborators / Creators
            <div className="mt-1">
              <ContributorPicker
                value={contributors}
                onChange={setContributors}
                className={inputClass}
              />
            </div>
          </div>

          <label className="block text-sm font-semibold">
            Live demo link
            <input name="project_url" value={form.project_url} onChange={change} className={inputClass} />
          </label>

          <label className="block text-sm font-semibold">
            Source code link
            <input name="github_url" value={form.github_url} onChange={change} className={inputClass} />
          </label>

          <label className="block text-sm font-semibold">
            New cover image (optional)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setCoverFile(e.target.files[0] || null)}
              className="mt-1 block w-full text-sm"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-lg bg-red-100 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-bold dark:border-stone-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#800000] px-5 py-2 text-sm font-bold text-white hover:bg-[#6b0000] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function DeleteModal({ project, onClose, onDeleted }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleDelete() {
    setBusy(true)
    setError('')

    try {
      await apiDelete(`/api/projects/${project.id}`)
      onDeleted()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-stone-900 dark:bg-stone-900 dark:text-white">
        <h2 className="text-lg font-extrabold">Delete this project?</h2>
        <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">
          "{project.title}" will be removed for good. This can't be undone.
        </p>

        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-red-100 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-bold dark:border-stone-700"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={busy}
            className="rounded-lg bg-red-600 px-5 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {busy ? 'Deleting...' : 'Yes, delete'}
          </button>
        </div>
      </div>
    </div>
  )
}