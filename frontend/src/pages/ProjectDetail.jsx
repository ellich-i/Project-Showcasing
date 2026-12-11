import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft, Eye, ExternalLink, GitBranch, FileText, Link2, Users, Calendar, X,
  CheckCircle, XCircle, ShieldCheck,
} from 'lucide-react'
import StudentAvatar from '../components/StudentAvatar'
import ProjectOwnerActions from '../components/ProjectOwnerActions'
import ProjectActions from '../components/ProjectActions'
import { apiGet, apiDelete, apiPatch, fileUrl, yearSection } from '../api'
import { projectTeam, projectTypeLabel } from '../data/projectLabels'

export default function ProjectDetail({ user }) {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [zoom, setZoom] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    apiGet(`/api/projects/${id}`)
      .then((result) => {
        if (!cancelled) setProject(result.project)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  async function removeMyCredit() {
    if (!window.confirm('Remove your name from this project? The project stays published.')) return

    try {
      await apiDelete(`/api/projects/${project.id}/contributors/me`)
      setProject((prev) => ({
        ...prev,
        contributors: (prev.contributors || []).filter((p) => p.id !== user.id),
      }))
    } catch (err) {
      window.alert(err.message)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F5F2] px-6 py-10 dark:bg-stone-950">
        <div className="mx-auto h-96 max-w-5xl animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />
      </main>
    )
  }

  if (error || !project) {
    return (
      <main className="min-h-screen bg-[#F7F5F2] px-6 py-16 text-center dark:bg-stone-950">
        <h1 className="text-2xl font-black">Project not found</h1>
        <p className="mt-2 text-stone-500">{error || 'This project is not available.'}</p>
        <Link to="/projects" className="mt-6 inline-block font-bold text-[#800000] dark:text-[#F5D76E]">
          Back to projects
        </Link>
      </main>
    )
  }

  const media = project.media || []
  const images = media.filter((m) => m.media_type === 'image')
  const videos = media.filter((m) => m.media_type === 'video')
  const documents = media.filter((m) => m.media_type === 'document')
  const links = media.filter((m) => m.media_type === 'link')
  const cover = fileUrl(project.cover_image)
  const team = projectTeam(project.team_members || [])
  const isContributor =
    !!user && (project.contributors || []).some((p) => p.id === user.id)
  const isOwner = user && String(user.id) === String(project.user_id)
  const isAdmin = user?.role === 'admin'
  const canReview = isAdmin || (user?.role === 'teacher' && !isOwner)

  return (
    <main className="min-h-screen bg-[#F7F5F2] pb-16 dark:bg-stone-950">
      {/* Header */}
      <section className="tech-hero px-6 py-10 text-white">
        <div className="mx-auto max-w-5xl">
          <Link
            to={canReview && project.status !== 'approved' ? (isAdmin ? '/admin/dashboard' : '/review') : '/projects'}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#F5D76E]"
          >
            <ArrowLeft size={16} />
            {canReview && project.status !== 'approved' ? 'Back to moderation' : 'All projects'}
          </Link>

          {project.category && (
            <p className="mt-6 text-xs font-bold uppercase tracking-widest text-[#F5D76E]">
              {project.category}
            </p>
          )}
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">{project.title}</h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/80">
            <AuthorLink userId={project.user_id} className="flex items-center gap-2 hover:text-white">
              <StudentAvatar name={project.student_name || 'Former member'} src={project.student_avatar} size="h-8 w-8" text="text-xs" />
              <span className="font-semibold">{project.student_name || 'Former member'}</span>
              {yearSection(project) && <span className="text-white/60">· {yearSection(project)}</span>}
            </AuthorLink>
            {project.school_year && (
              <span className="flex items-center gap-1"><Calendar size={14} /> {project.school_year}</span>
            )}
            <span className="flex items-center gap-1" title="Number of users who opened this project">
              <Eye size={14} /> {project.views ?? 0} {project.views === 1 ? 'view' : 'views'}
            </span>
          </div>

          {project.status === 'approved' && (
            <ProjectActions
              className="mt-5"
              tone="light"
              projectId={project.id}
              liked={project.liked_by_me}
              likeCount={project.like_count}
              saved={project.saved_by_me}
            />
          )}

          {project.status !== 'approved' && (
            <p className="mt-4 inline-block rounded-full bg-yellow-400/20 px-3 py-1 text-xs font-bold uppercase text-yellow-200">
              {project.status} - only you and admins can see this
            </p>
          )}

          {project.status === 'rejected' && project.rejection_reason && (
            <p className="mt-3 max-w-2xl rounded-xl bg-white/10 px-4 py-3 text-sm text-white">
              <span className="font-bold">Reason:</span> {project.rejection_reason}
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto mt-8 grid max-w-5xl gap-8 px-4 sm:px-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-8 lg:col-span-2">
          {cover && (
            <img
              src={cover}
              alt={project.title}
              className="w-full cursor-zoom-in rounded-2xl border border-stone-200 object-cover dark:border-stone-800"
              onClick={() => setZoom(cover)}
            />
          )}

          <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
            <h2 className="text-lg font-extrabold">About this project</h2>
            <p className="mt-3 whitespace-pre-line leading-7 text-stone-600 dark:text-stone-300">
              {project.description}
            </p>
          </section>

          {images.length > 0 && (
            <section>
              <h2 className="text-lg font-extrabold">Photos</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {images.map((item) => (
                  <figure key={item.id} className="overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
                    <img
                      src={fileUrl(item.url)}
                      alt={item.caption || project.title}
                      loading="lazy"
                      className="aspect-video w-full cursor-zoom-in object-cover"
                      onClick={() => setZoom(fileUrl(item.url))}
                    />
                    {item.caption && (
                      <figcaption className="p-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
                        {item.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {videos.length > 0 && (
            <section>
              <h2 className="text-lg font-extrabold">Videos</h2>
              <div className="mt-4 space-y-4">
                {videos.map((item) => (
                  <figure key={item.id} className="overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
                    <video src={fileUrl(item.url)} controls preload="metadata" className="w-full bg-black" />
                    {item.caption && (
                      <figcaption className="p-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
                        {item.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {(documents.length > 0 || links.length > 0) && (
            <section>
              <h2 className="text-lg font-extrabold">Documents and links</h2>
              <ul className="mt-4 space-y-3">
                {documents.map((item) => (
                  <li key={item.id}>
                    <a
                      href={fileUrl(item.url)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-start gap-3 rounded-xl border border-stone-200 bg-white p-4 hover:border-[#800000] dark:border-stone-800 dark:bg-stone-900"
                    >
                      <FileText className="mt-0.5 shrink-0 text-[#800000] dark:text-[#F5D76E]" size={20} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold">{item.original_name || 'Document'}</span>
                        {item.caption && <span className="mt-1 block text-sm text-stone-500">{item.caption}</span>}
                      </span>
                    </a>
                  </li>
                ))}
                {links.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="flex items-start gap-3 rounded-xl border border-stone-200 bg-white p-4 hover:border-[#800000] dark:border-stone-800 dark:bg-stone-900"
                    >
                      <Link2 className="mt-0.5 shrink-0 text-[#800000] dark:text-[#F5D76E]" size={20} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold">{item.url}</span>
                        {item.caption && <span className="mt-1 block text-sm text-stone-500">{item.caption}</span>}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Side column */}
        <aside className="space-y-5">
          {isContributor && (
            <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
              <p className="text-sm text-stone-600 dark:text-stone-300">
                You are credited on this project.
              </p>
              <button
                type="button"
                onClick={removeMyCredit}
                className="mt-3 w-full rounded-lg border border-stone-300 px-4 py-2 text-sm font-bold hover:border-[#800000] dark:border-stone-700"
              >
                Remove me from this project
              </button>
            </div>
          )}
          {canReview && (
            <AdminReviewPanel
              project={project}
              onChanged={(updated) => setProject((prev) => ({ ...prev, ...updated }))}
            />
          )}
          {(isOwner || isAdmin) && (
            <ProjectOwnerActions project={project} canEdit={isOwner} />
          )}
          {(project.project_url || project.github_url) && (
            <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
              {project.project_url && (
                <a
                  href={project.project_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#800000] px-4 py-3 text-sm font-bold text-white hover:bg-[#6b0000]"
                >
                  <ExternalLink size={16} /> Live demo
                </a>
              )}
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center justify-center gap-2 rounded-lg border border-stone-300 px-4 py-3 text-sm font-bold hover:border-[#800000] dark:border-stone-700"
                >
                  <GitBranch size={16} /> Source code
                </a>
              )}
            </div>
          )}

          {(project.technologies || []).length > 0 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
              <h2 className="text-sm font-extrabold">Tech stack</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.technologies.map((item) => (
                  <Link
                    key={item}
                    to={`/projects?tech=${encodeURIComponent(item)}`}
                    className="rounded-full bg-[#800000]/10 px-3 py-1 text-xs font-semibold text-[#800000] hover:bg-[#800000]/20 dark:bg-accent-400/10 dark:text-accent-300"
                  >
                    {item}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
            <h2 className="flex items-center gap-2 text-sm font-extrabold">
              <Users size={16} /> Team
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <AuthorLink userId={project.user_id} className="font-semibold text-[#800000] hover:underline dark:text-[#F5D76E]">
                  {project.student_name || 'Former member'}
                </AuthorLink>
                <span className="text-stone-500"> (owner)</span>
              </li>
              {(project.contributors || []).map((person) => (
                <li key={person.id}>
                  <AuthorLink
                    userId={person.id}
                    className="font-semibold text-[#800000] hover:underline dark:text-[#F5D76E]"
                  >
                    {person.full_name}
                  </AuthorLink>
                  <span className="text-stone-500">
                    {' '}({person.role === 'teacher' ? 'teacher' : 'student'})
                  </span>
                </li>
              ))}
              {team.names.map((name, index) => (
                <li key={`${name}-${index}`} className="text-stone-600 dark:text-stone-300">{name}</li>
              ))}
            </ul>
            {team.roles.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {team.roles.map((role) => (
                  <span
                    key={role}
                    className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-200"
                  >
                    {role === 'student' ? 'Students' : 'Teachers / Professors'}
                  </span>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Image viewer */}
      {zoom && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/85 p-4"
          onClick={() => setZoom(null)}
        >
          <button
            aria-label="Close"
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
            onClick={() => setZoom(null)}
          >
            <X size={22} />
          </button>
          <img src={zoom} alt="" className="max-h-full max-w-full rounded-lg object-contain" />
        </div>
      )}
    </main>
  )
}

// Admin review box: check everything on this page, then approve or reject
function AdminReviewPanel({ project, onChanged }) {
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function changeStatus(status, reasonText) {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const data = await apiPatch(`/api/projects/admin/${project.id}/status`, {
        status,
        reason: reasonText,
      })
      onChanged({ status: data.project.status, rejection_reason: data.project.rejection_reason })
      setMessage(data.message || 'Project updated.')
      setRejecting(false)
      setReason('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const statusColor = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  }[project.status] || 'bg-stone-100 text-stone-700'

  return (
    <div className="rounded-2xl border-2 border-[#800000]/30 bg-white p-5 dark:border-[#F5D76E]/30 dark:bg-stone-900">
      <h2 className="flex items-center gap-2 text-sm font-extrabold">
        <ShieldCheck size={16} /> Review submission
      </h2>

      <p className="mt-2 text-sm">
        Status:{' '}
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${statusColor}`}>
          {project.status}
        </span>
      </p>

      <dl className="mt-3 space-y-1 text-xs text-stone-500 dark:text-stone-400">
        {project.student_email && <div>Email: {project.student_email}</div>}
        {project.project_type && <div>Type: {projectTypeLabel(project.project_type)}</div>}
        <div>Submitted: {new Date(project.created_at).toLocaleString()}</div>
      </dl>

      <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">
        Check the description, photos, videos, documents and links before deciding.
      </p>

      <div className="mt-4 flex gap-2">
        {project.status !== 'approved' && (
          <button
            type="button"
            disabled={busy}
            onClick={() => changeStatus('approved')}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-green-600 px-3 py-2.5 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-50"
          >
            <CheckCircle size={16} /> Approve
          </button>
        )}
        {project.status !== 'rejected' && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setRejecting(true)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2.5 text-sm font-bold text-white hover:bg-amber-700 disabled:opacity-50"
          >
            <XCircle size={16} /> Reject
          </button>
        )}
      </div>

      {rejecting && (
        <div className="mt-3 space-y-2">
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Tell the student what to fix..."
            className="w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-[#800000] dark:border-stone-700"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy || !reason.trim()}
              onClick={() => changeStatus('rejected', reason)}
              className="rounded-lg bg-[#800000] px-3 py-2 text-sm font-bold text-white hover:bg-[#6b0000] disabled:opacity-50"
            >
              Confirm reject
            </button>
            <button
              type="button"
              onClick={() => setRejecting(false)}
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-bold dark:border-stone-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {message && <p className="mt-3 text-sm font-semibold text-green-700 dark:text-green-400">{message}</p>}
      {error && <p className="mt-3 text-sm font-semibold text-red-600">{error}</p>}
    </div>
  )
}

// Links to the student's profile, or shows plain text for a former member
function AuthorLink({ userId, children, className, ...props }) {
  if (!userId) {
    return <span className={className}>{children}</span>
  }

  return (
    <Link to={`/students/${userId}`} className={className} {...props}>
      {children}
    </Link>
  )
}