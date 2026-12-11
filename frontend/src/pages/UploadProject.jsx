import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Upload, FolderOpen, Clock, CheckCircle, XCircle } from 'lucide-react'
import MediaPicker from '../components/MediaPicker'
import SuggestionInput from '../components/SuggestionInput'
import ContributorPicker from '../components/ContributorPicker'
import { CATEGORIES, PROJECT_TYPES, TECHNOLOGY_SUGGESTIONS } from '../data/projectLabels'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function imageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${API_BASE}${path}`
}

export default function UploadProject() {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    project_type: '',
    technologies: '',
    project_url: '',
    github_url: '',
  })

  const [contributors, setContributors] = useState([])
  const [coverImage, setCoverImage] = useState(null)
  const [preview, setPreview] = useState('')
  const [items, setItems] = useState([])
  const [links, setLinks] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadMyProjects() {
    setFetching(true)

    try {
      const response = await fetch(`${API_BASE}/api/projects/mine`, {
        credentials: 'include',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load your submissions.')
      }

      setSubmissions(data.projects || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setFetching(false)
    }
  }

  useEffect(() => {
    loadMyProjects()
  }, [])

  function update(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }))
  }

  function selectImage(e) {
    const file = e.target.files?.[0]

    setCoverImage(file || null)
    setPreview(file ? URL.createObjectURL(file) : '')
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (coverImage && coverImage.size > 5 * 1024 * 1024) {
      setError('Cover image must be 5 MB or smaller.')
      return
    }

    const formData = new FormData()

    formData.append('title', form.title)
    formData.append('description', form.description)
    formData.append('category', form.category)
    formData.append('project_type', form.project_type)
    formData.append('technologies', form.technologies)
    formData.append('contributor_ids', JSON.stringify(contributors.map((p) => p.id)))
    formData.append('project_url', form.project_url)
    formData.append('github_url', form.github_url)

    if (coverImage) {
      formData.append('cover_image', coverImage)
    }

    setLoading(true)

    try {
      const response = await fetch(`${API_BASE}/api/projects`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Project submission failed.')
      }

      if (items.length || links.length) {
        const media = new FormData()
        items.forEach((item) => media.append('files', item.file))
        media.append('captions', JSON.stringify(items.map((item) => item.caption)))
        media.append('links', JSON.stringify(links))

        const mediaResponse = await fetch(
          `${API_BASE}/api/projects/${data.project.id}/media`,
          { method: 'POST', credentials: 'include', body: media }
        )
        const mediaData = await mediaResponse.json()

        if (!mediaResponse.ok) {
          throw new Error(
            mediaData.message || 'Project saved, but the files could not be uploaded.'
          )
        }
      }

      setSuccess(data.message || 'Project submitted successfully.')

      setForm({
        title: '',
        description: '',
        category: '',
        project_type: '',
        technologies: '',
        project_url: '',
        github_url: '',
      })

      setCoverImage(null)
      setItems([])
      setLinks([])
      setContributors([])
      setPreview('')

      const fileInput = document.getElementById('cover_image')
      if (fileInput) fileInput.value = ''

      await loadMyProjects()
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to the backend. Please check your server.'
          : err.message
      )
    } finally {
      setLoading(false)
    }
  }

  function statusIcon(status) {
    if (status === 'approved') return <CheckCircle size={17} />
    if (status === 'rejected') return <XCircle size={17} />
    return <Clock size={17} />
  }

  function statusStyle(status) {
    if (status === 'approved') return 'bg-green-100 text-green-700'
    if (status === 'rejected') return 'bg-red-100 text-red-700'
    return 'bg-amber-100 text-amber-800'
  }

  return (
    <main className="min-h-screen bg-[#fffaf0] px-4 py-10 text-stone-900 dark:bg-[#180909] dark:text-white sm:px-6">
      <div className="mx-auto max-w-5xl">

        <div className="mb-8">
          <p className="text-sm font-bold tracking-widest text-[#800000] dark:text-[#F5D76E]">
            PROJECT PORTAL
          </p>
          <h1 className="mt-2 text-3xl font-black">Upload Your Project</h1>
          <p className="mt-2 text-stone-500 dark:text-stone-400">
            Share your work with the student project showcase community.
          </p>
        </div>

        <section className="rounded-2xl border border-[#800000]/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#2b1717] sm:p-8">
          <form onSubmit={submit} className="space-y-5">

            <label className="block text-sm font-semibold">
              Project Title *
              <input
                name="title"
                value={form.title}
                onChange={update}
                maxLength={200}
                required
                placeholder="Enter your project title"
                className="mt-2 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 outline-none focus:border-[#800000] dark:border-white/20"
              />
            </label>

            <label className="block text-sm font-semibold">
              Project Description * (no word limit)
              <textarea
                name="description"
                value={form.description}
                onChange={update}
                required
                rows={10}
                placeholder="Describe what your project does..."
                className="mt-2 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 outline-none focus:border-[#800000] dark:border-white/20"
              />
            </label>

            <label className="block text-sm font-semibold">
              Project Type *
              <select
                name="project_type"
                value={form.project_type}
                onChange={update}
                required
                className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none focus:border-[#800000] dark:border-white/20 dark:bg-[#2b1717] dark:text-white"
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
                onChange={update}
                className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none focus:border-[#800000] dark:border-white/20 dark:bg-[#2b1717] dark:text-white"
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
              Technologies Used
              <SuggestionInput
                value={form.technologies}
                onChange={(technologies) => setForm((previous) => ({ ...previous, technologies }))}
                options={TECHNOLOGY_SUGGESTIONS}
                placeholder="React, Node.js, PostgreSQL (separate with commas)"
                className="mt-2 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 outline-none focus:border-[#800000] dark:border-white/20"
              />
              <p className="mt-2 text-xs text-stone-500">
                Choose multiple suggestions with the dropdown, or enter your own separated by commas.
              </p>
            </label>

            <div className="block text-sm font-semibold">
              Collaborators / Creators
              <div className="mt-2">
                <ContributorPicker
                  value={contributors}
                  onChange={setContributors}
                  className="w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 outline-none focus:border-[#800000] dark:border-white/20"
                />
              </div>
              <span className="mt-2 block text-xs font-normal text-stone-500">
                Pick registered students or teachers. They are credited on the project and on their own profiles.
              </span>
            </div>

            <div>
              <label htmlFor="cover_image" className="block text-sm font-semibold">
                Project Cover Image
              </label>

              <label
                htmlFor="cover_image"
                className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#800000]/30 bg-[#800000]/5 p-8 text-center transition hover:bg-[#800000]/10 dark:border-[#F5D76E]/30"
              >
                {preview ? (
                  <img
                    src={preview}
                    alt="Project preview"
                    className="max-h-64 rounded-lg object-contain"
                  />
                ) : (
                  <>
                    <Upload className="mb-3 text-[#800000] dark:text-[#F5D76E]" size={32} />
                    <span className="font-semibold">Choose a cover image</span>
                    <span className="mt-1 text-xs text-stone-500">
                      JPG, PNG, or WEBP. Maximum 5 MB.
                    </span>
                  </>
                )}
              </label>

              <input
                id="cover_image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={selectImage}
                className="sr-only"
              />
            </div>

            <label className="block text-sm font-semibold">
              Live Project Link (optional)
              <input
                name="project_url"
                type="url"
                value={form.project_url}
                onChange={update}
                placeholder="https://your-project.com"
                className="mt-2 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 outline-none focus:border-[#800000] dark:border-white/20"
              />
            </label>

            <label className="block text-sm font-semibold">
              GitHub Link (optional)
              <input
                name="github_url"
                type="url"
                value={form.github_url}
                onChange={update}
                placeholder="https://github.com/username/project"
                className="mt-2 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 outline-none focus:border-[#800000] dark:border-white/20"
              />
            </label>

            <MediaPicker
              items={items}
              setItems={setItems}
              links={links}
              setLinks={setLinks}
            />

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {success && (
              <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#800000] px-5 py-3.5 font-bold text-white transition hover:bg-[#600000] disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Project for Review'}
            </button>

            <p className="text-center text-xs text-stone-500">
              Your project will be reviewed by an administrator before appearing in the gallery.
            </p>
          </form>
        </section>

        <section className="mt-12">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black">My Submissions</h2>
              <p className="mt-1 text-sm text-stone-500">
                Check the review status of your projects.
              </p>
            </div>
            <Link
              to="/projects"
              className="text-sm font-bold text-[#800000] hover:underline dark:text-[#F5D76E]"
            >
              View Gallery
            </Link>
          </div>

          {fetching ? (
            <p className="py-6 text-center text-stone-500">Loading submissions...</p>
          ) : submissions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 p-8 text-center dark:border-white/20">
              <FolderOpen className="mx-auto mb-3 text-stone-400" size={32} />
              <p className="font-semibold">You haven't submitted a project yet.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {submissions.map((project) => (
                <article
                  key={project.id}
                  className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-white/10 dark:bg-[#2b1717]"
                >
                  <h3 className="font-bold">{project.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-stone-500">
                    {project.description}
                  </p>
                  <span className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyle(project.status)}`}>
                    {statusIcon(project.status)}
                    {project.status}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  )
}