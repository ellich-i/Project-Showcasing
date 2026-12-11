import { useEffect, useState } from 'react'
import {
  Users,
  ShieldCheck,
  RefreshCw,
  CheckCircle,
  XCircle,
  Trash2,
  FolderOpen,
  KeyRound,
} from 'lucide-react'
import { projectTypeLabel } from '../data/projectLabels'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const STATUS_TABS = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All' },
]

// Sends the sign-in cookie, reads the JSON reply, and throws a clear error
async function adminRequest(path, options = {}) {
  const headers = { Accept: 'application/json' }
  if (options.body) headers['Content-Type'] = 'application/json'

  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers,
    ...options,
  })

  const text = await response.text()
  let data = {}

  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    throw new Error('The server returned an invalid response. Check your backend.')
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status}).`)
  }

  return data
}

function friendly(err) {
  return err.message === 'Failed to fetch'
    ? 'Cannot connect to the backend. Make sure your server is running.'
    : err.message
}

function imageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${API_BASE}${path}`
}

// Only allow normal web links (this blocks "javascript:" links)
function safeLink(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url) ? url : null
}

function statusStyle(status) {
  if (status === 'approved') return 'bg-green-100 text-green-700'
  if (status === 'rejected') return 'bg-red-100 text-red-700'
  return 'bg-amber-100 text-amber-800'
}

// Shows a saved code like "K7P2" "9XQM" as K7P2-9XQM
function formatCode(code) {
  return code && code.length === 8 ? `${code.slice(0, 4)}-${code.slice(4)}` : code
}

function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString('en-PH', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    : ''
}

export default function AdminDashboard({ user }) {
  // Users
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Projects
  const [projects, setProjects] = useState([])
  const [projLoading, setProjLoading] = useState(true)
  const [projError, setProjError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [statusFilter, setStatusFilter] = useState('pending')
  const [rejectingId, setRejectingId] = useState(null)
  const [reason, setReason] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [userMessage, setUserMessage] = useState('')
  const [userActionError, setUserActionError] = useState('')
  const [userBusyId, setUserBusyId] = useState(null)
  const [tempPassword, setTempPassword] = useState(null)
  const [codes, setCodes] = useState([])
  const [codesLoading, setCodesLoading] = useState(true)
  const [codeLabel, setCodeLabel] = useState('')
  const [codeBusy, setCodeBusy] = useState(false)
  const [codeMessage, setCodeMessage] = useState('')
  const [codeError, setCodeError] = useState('')

  async function loadUsers() {
    setLoading(true)
    setError('')

    try {
      const data = await adminRequest('/api/users/admin/users')
      setUsers(Array.isArray(data.users) ? data.users : [])
    } catch (err) {
      setError(friendly(err))
    } finally {
      setLoading(false)
    }
  }

  async function loadProjects() {
    setProjLoading(true)
    setProjError('')

    try {
      const data = await adminRequest('/api/projects/admin/all')
      setProjects(Array.isArray(data.projects) ? data.projects : [])
    } catch (err) {
      setProjError(friendly(err))
    } finally {
      setProjLoading(false)
    }
  }

  // Approve or reject (a reason is needed to reject)
  async function setStatus(id, status, reasonText) {
    setBusyId(id)
    setActionMessage('')
    setProjError('')

    try {
      const data = await adminRequest(`/api/projects/admin/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reason: reasonText }),
      })

      setActionMessage(data.message || 'Project updated.')
      setRejectingId(null)
      setReason('')
      await loadProjects()
    } catch (err) {
      setProjError(friendly(err))
    } finally {
      setBusyId(null)
    }
  }

  async function deleteProject(id, title) {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return

    setBusyId(id)
    setActionMessage('')
    setProjError('')

    try {
      const data = await adminRequest(`/api/projects/admin/${id}`, {
        method: 'DELETE',
      })

      setActionMessage(data.message || 'Project deleted.')
      await loadProjects()
    } catch (err) {
      setProjError(friendly(err))
    } finally {
      setBusyId(null)
    }
  }

  async function changeAccountStatus(id, status) {
    setUserBusyId(id)
    setUserMessage('')
    setUserActionError('')

    try {
      const data = await adminRequest(`/api/users/admin/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })

      setUserMessage(data.message || 'Account updated.')
      await loadUsers()
    } catch (err) {
      setUserActionError(friendly(err))
    } finally {
      setUserBusyId(null)
    }
  }

  async function deleteAccount(id, name) {
    const ok = window.confirm(
      `Delete the account of "${name}"?\n\nTheir projects will stay and show "Former member". Their name, email and profile are removed. This cannot be undone.`
    )
    if (!ok) return

    setUserBusyId(id)
    setUserMessage('')
    setUserActionError('')

    try {
      const data = await adminRequest(`/api/users/admin/users/${id}`, {
        method: 'DELETE',
      })

      setUserMessage(data.message || 'Account deleted.')
      await Promise.all([loadUsers(), loadProjects()])
    } catch (err) {
      setUserActionError(friendly(err))
    } finally {
      setUserBusyId(null)
    }
  }

  async function changeRole(id, role, name) {
    const label = role === 'admin' ? 'an administrator' : 'a teacher'
    if (!window.confirm(`Make "${name}" ${label}?`)) return

    setUserBusyId(id)
    setUserMessage('')
    setUserActionError('')

    try {
      const data = await adminRequest(`/api/users/admin/users/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      })

      setUserMessage(data.message || 'Role updated.')
      await loadUsers()
    } catch (err) {
      setUserActionError(friendly(err))
    } finally {
      setUserBusyId(null)
    }
  }

  async function resetPassword(id, name) {
    const ok = window.confirm(
      `Create a temporary password for "${name}"?\n\nTheir current password will stop working.`
    )
    if (!ok) return

    setUserBusyId(id)
    setUserMessage('')
    setUserActionError('')
    setTempPassword(null)

    try {
      const data = await adminRequest(
        `/api/users/admin/users/${id}/reset-password`,
        { method: 'POST' }
      )

      setTempPassword({ name, value: data.temporary_password })
    } catch (err) {
      setUserActionError(friendly(err))
    } finally {
      setUserBusyId(null)
    }
  }

  async function copyTempPassword() {
    try {
      await navigator.clipboard.writeText(tempPassword.value)
      setUserMessage('Copied to clipboard.')
    } catch {
      setUserActionError('Could not copy. Please select it and copy by hand.')
    }
  }

  async function loadCodes() {
    setCodesLoading(true)

    try {
      const data = await adminRequest('/api/users/admin/teacher-codes')
      setCodes(Array.isArray(data.codes) ? data.codes : [])
    } catch (err) {
      setCodeError(friendly(err))
    } finally {
      setCodesLoading(false)
    }
  }

  async function createCode(e) {
    e.preventDefault()
    setCodeBusy(true)
    setCodeMessage('')
    setCodeError('')

    try {
      const data = await adminRequest('/api/users/admin/teacher-codes', {
        method: 'POST',
        body: JSON.stringify({ label: codeLabel }),
      })

      setCodeMessage(
        `Code for ${data.code.label}: ${formatCode(data.code.code)} (valid for 7 days)`
      )
      setCodeLabel('')
      await loadCodes()
    } catch (err) {
      setCodeError(friendly(err))
    } finally {
      setCodeBusy(false)
    }
  }

  async function revokeCode(id, label) {
    if (!window.confirm(`Revoke the code for "${label}"?`)) return

    setCodeMessage('')
    setCodeError('')

    try {
      const data = await adminRequest(`/api/users/admin/teacher-codes/${id}`, {
        method: 'DELETE',
      })

      setCodeMessage(data.message || 'Code revoked.')
      await loadCodes()
    } catch (err) {
      setCodeError(friendly(err))
    }
  }

  async function copyCode(code) {
    try {
      await navigator.clipboard.writeText(formatCode(code))
      setCodeMessage('Copied to clipboard.')
    } catch {
      setCodeError('Could not copy. Please select it and copy by hand.')
    }
  }

  useEffect(() => {
    loadUsers()
    loadProjects()
    loadCodes()
  }, [])

  const counts = {
    pending: projects.filter((p) => p.status === 'pending').length,
    approved: projects.filter((p) => p.status === 'approved').length,
    rejected: projects.filter((p) => p.status === 'rejected').length,
    all: projects.length,
  }

  const visibleProjects =
    statusFilter === 'all'
      ? projects
      : projects.filter((p) => p.status === statusFilter)

  const cards = [
    { label: 'Registered Users', value: loading ? '—' : users.length, icon: Users },
    { label: 'Pending Review', value: projLoading ? '—' : counts.pending, icon: FolderOpen },
    { label: 'Account Role', value: 'Administrator', icon: ShieldCheck, small: true },
  ]

  return (
    <main className="min-h-screen bg-[#fffaf0] px-4 py-10 text-stone-900 dark:bg-[#180909] dark:text-white sm:px-6">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 rounded-2xl bg-[#800000] p-7 text-white shadow-lg sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-xl border border-[#F5D76E]/30 bg-white/10 text-[#F5D76E]">
                <ShieldCheck size={29} />
              </div>

              <div>
                <p className="text-sm font-semibold tracking-widest text-[#F5D76E]">
                  ADMINISTRATION
                </p>
                <h1 className="mt-1 text-3xl font-black">Admin Dashboard</h1>
              </div>
            </div>

            <span className="rounded-full border border-[#F5D76E]/40 bg-white/10 px-4 py-2 text-sm font-semibold text-[#F5D76E]">
              Administrator
            </span>
          </div>

          <p className="mt-5 text-white/75">
            Welcome, {user?.full_name || 'Administrator'}. Manage and monitor
            your showcase platform here.
          </p>
        </div>

        {/* Summary cards */}
        <section className="mb-8 grid gap-5 sm:grid-cols-3">
          {cards.map(({ label, value, icon: Icon, small }) => (
            <div
              key={label}
              className="rounded-2xl border border-[#800000]/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#2b1717]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-stone-500 dark:text-stone-400">
                    {label}
                  </p>
                  <p
                    className={`mt-2 font-black text-[#800000] dark:text-[#F5D76E] ${small ? 'text-2xl' : 'text-4xl'
                      }`}
                  >
                    {value}
                  </p>
                </div>

                <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#800000]/10 text-[#800000] dark:bg-[#F5D76E]/10 dark:text-[#F5D76E]">
                  <Icon size={26} />
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Project moderation */}
        <section className="mb-8 overflow-hidden rounded-2xl border border-[#800000]/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#2b1717]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 p-6 dark:border-white/10">
            <div>
              <h2 className="text-xl font-extrabold">Project Moderation</h2>
              <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                Review, approve, reject, or delete submitted projects.
              </p>
            </div>

            <button
              type="button"
              onClick={loadProjects}
              disabled={projLoading}
              className="flex items-center gap-2 rounded-xl bg-[#800000] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#600000] disabled:opacity-50"
            >
              <RefreshCw size={16} className={projLoading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {/* Status tabs */}
          <div className="flex flex-wrap gap-2 border-b border-stone-200 p-4 dark:border-white/10">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`rounded-lg px-4 py-2 text-sm font-bold transition ${statusFilter === tab.value
                  ? 'bg-[#800000] text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-white/10 dark:text-stone-200'
                  }`}
              >
                {tab.label} ({counts[tab.value]})
              </button>
            ))}
          </div>

          {actionMessage && (
            <p role="status" className="m-5 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
              {actionMessage}
            </p>
          )}

          {projError && (
            <p role="alert" className="m-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {projError}
            </p>
          )}

          {projLoading ? (
            <div className="p-12 text-center text-sm text-stone-500">
              Loading projects...
            </div>
          ) : visibleProjects.length === 0 ? (
            <div className="p-12 text-center">
              <FolderOpen className="mx-auto mb-3 text-stone-400" size={35} />
              <p className="font-semibold">No projects here.</p>
            </div>
          ) : (
            <div className="divide-y divide-stone-100 dark:divide-white/10">
              {visibleProjects.map((p) => (
                <article key={p.id} className="p-5">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    {p.cover_image && (
                      <img
                        src={imageUrl(p.cover_image)}
                        alt=""
                        className="h-24 w-full rounded-lg object-cover sm:w-40"
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold">{p.title}</h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${statusStyle(p.status)}`}
                        >
                          {p.status}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                        by {p.student_name || 'Former member'}
                        {p.author_role ? ` (${p.author_role})` : ''}
                        {p.student_email ? ` · ${p.student_email}` : ''}
                        {p.project_type ? ` · ${projectTypeLabel(p.project_type)}` : ''}
                        {p.category ? ` · ${p.category}` : ''}
                      </p>

                      <p className="mt-2 line-clamp-3 text-sm text-stone-600 dark:text-stone-300">
                        {p.description}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-4 text-sm font-semibold">
                        {safeLink(p.github_url) && (
                          <a
                            href={safeLink(p.github_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#800000] hover:underline dark:text-[#F5D76E]"
                          >
                            GitHub
                          </a>
                        )}
                        {safeLink(p.project_url) && (
                          <a
                            href={safeLink(p.project_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#800000] hover:underline dark:text-[#F5D76E]"
                          >
                            Live project
                          </a>
                        )}
                      </div>

                      {p.status === 'rejected' && p.rejection_reason && (
                        <p className="mt-2 text-sm text-red-700 dark:text-red-300">
                          Reason: {p.rejection_reason}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {p.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => setStatus(p.id, 'approved')}
                        disabled={busyId === p.id}
                        className="flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        <CheckCircle size={16} /> Approve
                      </button>
                    )}

                    {p.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => {
                          setRejectingId(p.id)
                          setReason('')
                        }}
                        disabled={busyId === p.id}
                        className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 text-sm font-bold text-white hover:bg-amber-700 disabled:opacity-50"
                      >
                        <XCircle size={16} /> Reject
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteProject(p.id, p.title)}
                      disabled={busyId === p.id}
                      className="flex items-center gap-1.5 rounded-lg border border-red-300 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={16} /> Delete
                    </button>
                  </div>

                  {/* Reject box */}
                  {rejectingId === p.id && (
                    <div className="mt-3 space-y-2">
                      <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        maxLength={500}
                        rows={3}
                        placeholder="Tell the owner why this project was rejected..."
                        className="w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-[#800000] dark:border-white/20"
                      />

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setStatus(p.id, 'rejected', reason)}
                          disabled={busyId === p.id || !reason.trim()}
                          className="rounded-lg bg-[#800000] px-4 py-2 text-sm font-bold text-white hover:bg-[#600000] disabled:opacity-50"
                        >
                          Confirm reject
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejectingId(null)}
                          className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-bold dark:border-white/20"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Teacher access codes */}
        <section className="mb-8 overflow-hidden rounded-2xl border border-[#800000]/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#2b1717]">
          <div className="border-b border-stone-200 p-6 dark:border-white/10">
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              <KeyRound size={20} /> Teacher Access Codes
            </h2>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              Make one code per teacher. Each code works once and expires in 7 days.
            </p>

            <form onSubmit={createCode} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                value={codeLabel}
                onChange={(e) => setCodeLabel(e.target.value)}
                maxLength={100}
                placeholder="Who is this code for? (e.g. Prof. Santos)"
                className="flex-1 rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[#800000] dark:border-white/20"
              />
              <button
                type="submit"
                disabled={codeBusy || !codeLabel.trim()}
                className="rounded-xl bg-[#800000] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#600000] disabled:opacity-50"
              >
                Generate code
              </button>
            </form>
          </div>

          {codeMessage && (
            <p role="status" className="m-5 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
              {codeMessage}
            </p>
          )}

          {codeError && (
            <p role="alert" className="m-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {codeError}
            </p>
          )}

          {codesLoading ? (
            <div className="p-10 text-center text-sm text-stone-500">Loading codes...</div>
          ) : codes.length === 0 ? (
            <div className="p-10 text-center text-sm text-stone-500">
              No codes yet. Generate one for a teacher above.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-[#800000]/5 text-[#800000] dark:bg-white/5 dark:text-[#F5D76E]">
                  <tr>
                    <th className="px-6 py-4 font-bold">Code</th>
                    <th className="px-6 py-4 font-bold">For</th>
                    <th className="px-6 py-4 font-bold">Status</th>
                    <th className="px-6 py-4 font-bold">Details</th>
                    <th className="px-6 py-4 font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100 dark:divide-white/10">
                  {codes.map((c) => {
                    const dead = c.state !== 'active'

                    return (
                      <tr key={c.id}>
                        <td className="px-6 py-4">
                          <span
                            className={`font-mono text-base font-bold tracking-wider ${dead
                                ? 'text-stone-400 line-through'
                                : 'select-all text-[#800000] dark:text-[#F5D76E]'
                              }`}
                          >
                            {formatCode(c.code)}
                          </span>
                        </td>

                        <td className="px-6 py-4 font-semibold">{c.label}</td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${c.state === 'active'
                                ? 'bg-green-100 text-green-700'
                                : c.state === 'used'
                                  ? 'bg-stone-200 text-stone-700'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                          >
                            {c.state}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-xs text-stone-500 dark:text-stone-400">
                          {c.state === 'used'
                            ? `Used by ${c.used_by_name || 'a former member'} on ${formatDate(c.used_at)}`
                            : c.state === 'expired'
                              ? `Expired ${formatDate(c.expires_at)}`
                              : `Expires ${formatDate(c.expires_at)}`}
                        </td>

                        <td className="px-6 py-4">
                          {c.state === 'active' ? (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => copyCode(c.code)}
                                className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-bold hover:border-[#800000] dark:border-white/20"
                              >
                                Copy
                              </button>
                              <button
                                type="button"
                                onClick={() => revokeCode(c.id, c.label)}
                                className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50"
                              >
                                Revoke
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-stone-400">—</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* User management */}
        <section className="overflow-hidden rounded-2xl border border-[#800000]/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#2b1717]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 p-6 dark:border-white/10">
            <div>
              <h2 className="text-xl font-extrabold">User Management</h2>
              <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                Suspend, reactivate, or delete accounts.
              </p>
            </div>

            <button
              type="button"
              onClick={loadUsers}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-[#800000] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#600000] disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {userMessage && (
            <p role="status" className="m-5 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
              {userMessage}
            </p>
          )}

          {tempPassword && (
            <div
              role="status"
              className="m-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
            >
              <p className="font-bold">Temporary password for {tempPassword.name}</p>

              <p className="mt-2 select-all rounded-lg bg-white px-3 py-2 font-mono text-base tracking-wider">
                {tempPassword.value}
              </p>

              <p className="mt-2 text-xs">
                Copy it now. It will not be shown again. Give it to the user
                privately and ask them to change it in Settings.
              </p>

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={copyTempPassword}
                  className="rounded-lg bg-[#800000] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#600000]"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => setTempPassword(null)}
                  className="rounded-lg border border-amber-400 px-3 py-1.5 text-xs font-bold"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {userActionError && (
            <p role="alert" className="m-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {userActionError}
            </p>
          )}

          {error && (
            <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p className="font-bold">Unable to load users</p>
              <p className="mt-1">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="p-12 text-center text-sm text-stone-500">
              Loading registered users...
            </div>
          ) : !error && users.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="mx-auto mb-3 text-stone-400" size={35} />
              <p className="font-semibold">No registered users found.</p>
            </div>
          ) : users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-[#800000]/5 text-[#800000] dark:bg-white/5 dark:text-[#F5D76E]">
                  <tr>
                    <th className="px-6 py-4 font-bold">Name</th>
                    <th className="px-6 py-4 font-bold">Email</th>
                    <th className="px-6 py-4 font-bold">Role</th>
                    <th className="px-6 py-4 font-bold">Status</th>
                    <th className="px-6 py-4 font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100 dark:divide-white/10">
                  {users.map((account) => {
                    const isSelf = account.id === user?.id
                    const suspended = (account.status || 'active') === 'suspended'

                    return (
                      <tr key={account.id}>
                        <td className="px-6 py-4 font-semibold">
                          {account.full_name || 'Unnamed User'}
                        </td>

                        <td className="px-6 py-4 text-stone-500 dark:text-stone-300">
                          {account.email}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${account.role === 'admin'
                              ? 'bg-[#F5D76E]/30 text-[#800000] dark:text-[#F5D76E]'
                              : 'bg-stone-100 text-stone-600 dark:bg-white/10 dark:text-stone-300'
                              }`}
                          >
                            {account.role || 'student'}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${suspended
                              ? 'bg-red-100 text-red-700'
                              : 'bg-green-100 text-green-700'
                              }`}
                          >
                            {suspended ? 'suspended' : 'active'}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          {isSelf ? (
                            <span className="text-xs text-stone-400">You</span>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {account.role === 'teacher' && (
                                <button
                                  type="button"
                                  onClick={() => changeRole(account.id, 'admin', account.full_name)}
                                  disabled={userBusyId === account.id}
                                  className="rounded-lg bg-[#800000] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#600000] disabled:opacity-50"
                                >
                                  Make admin
                                </button>
                              )}

                              {account.role === 'admin' && (
                                <button
                                  type="button"
                                  onClick={() => changeRole(account.id, 'teacher', account.full_name)}
                                  disabled={userBusyId === account.id}
                                  className="rounded-lg border border-[#800000] px-3 py-1.5 text-xs font-bold text-[#800000] hover:bg-[#800000]/5 disabled:opacity-50 dark:border-[#F5D76E] dark:text-[#F5D76E]"
                                >
                                  Make teacher
                                </button>
                              )}

                              {account.role !== 'admin' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => resetPassword(account.id, account.full_name)}
                                    disabled={userBusyId === account.id}
                                    className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-bold hover:border-[#800000] disabled:opacity-50 dark:border-white/20"
                                  >
                                    Reset password
                                  </button>

                                  {suspended ? (
                                    <button
                                      type="button"
                                      onClick={() => changeAccountStatus(account.id, 'active')}
                                      disabled={userBusyId === account.id}
                                      className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-50"
                                    >
                                      Reactivate
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => changeAccountStatus(account.id, 'suspended')}
                                      disabled={userBusyId === account.id}
                                      className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50"
                                    >
                                      Suspend
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => deleteAccount(account.id, account.full_name)}
                                    disabled={userBusyId === account.id}
                                    className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                                  >
                                    Delete
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  )
}