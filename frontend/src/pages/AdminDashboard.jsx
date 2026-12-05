
import { useEffect, useState } from 'react'
import { Users, ShieldCheck, RefreshCw } from 'lucide-react'

const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function AdminDashboard({ user }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadUsers() {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_BASE}/api/users/admin/users`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
        },
      })

      const text = await response.text()
      let data

      try {
        data = text ? JSON.parse(text) : {}
      } catch {
        throw new Error(
          'The server returned an invalid response. Check your backend.'
        )
      }

      if (!response.ok) {
        throw new Error(data.message || `Request failed (${response.status}).`)
      }

      setUsers(Array.isArray(data.users) ? data.users : [])
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to the backend. Make sure your server is running.'
          : err.message
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  return (
    <main className="min-h-screen bg-[#fffaf0] px-4 py-10 text-slate-900 dark:bg-[#180909] dark:text-white sm:px-6">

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
                <h1 className="mt-1 text-3xl font-black">
                  Admin Dashboard
                </h1>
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
        <section className="mb-8 grid gap-5 sm:grid-cols-2">

          <div className="rounded-2xl border border-[#800000]/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#2b1717]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  Registered Users
                </p>

                <p className="mt-2 text-4xl font-black text-[#800000] dark:text-[#F5D76E]">
                  {loading ? '—' : users.length}
                </p>
              </div>

              <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#800000]/10 text-[#800000] dark:bg-[#F5D76E]/10 dark:text-[#F5D76E]">
                <Users size={26} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#800000]/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#2b1717]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  Account Role
                </p>

                <p className="mt-2 text-2xl font-black text-[#800000] dark:text-[#F5D76E]">
                  Administrator
                </p>
              </div>

              <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#800000]/10 text-[#800000] dark:bg-[#F5D76E]/10 dark:text-[#F5D76E]">
                <ShieldCheck size={26} />
              </div>
            </div>
          </div>

        </section>

        {/* User management */}
        <section className="overflow-hidden rounded-2xl border border-[#800000]/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#2b1717]">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-6 dark:border-white/10">

            <div>
              <h2 className="text-xl font-extrabold">
                User Management
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                View accounts registered on the platform.
              </p>
            </div>

            <button
              type="button"
              onClick={loadUsers}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-[#800000] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#600000] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>

          </div>

          {error && (
            <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p className="font-bold">Unable to load users</p>
              <p className="mt-1">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading registered users...
            </div>
          ) : !error && users.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="mx-auto mb-3 text-slate-400" size={35} />
              <p className="font-semibold">No registered users found.</p>
              <p className="mt-1 text-sm text-slate-500">
                Registered accounts will appear here.
              </p>
            </div>
          ) : users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">

                <thead className="bg-[#800000]/5 text-[#800000] dark:bg-white/5 dark:text-[#F5D76E]">
                  <tr>
                    <th className="px-6 py-4 font-bold">Name</th>
                    <th className="px-6 py-4 font-bold">Email</th>
                    <th className="px-6 py-4 font-bold">Role</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {users.map((account) => (
                    <tr key={account.id}>
                      <td className="px-6 py-4 font-semibold">
                        {account.full_name || 'Unnamed User'}
                      </td>

                      <td className="px-6 py-4 text-slate-500 dark:text-slate-300">
                        {account.email}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                            account.role === 'admin'
                              ? 'bg-[#F5D76E]/30 text-[#800000] dark:text-[#F5D76E]'
                              : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                          }`}
                        >
                          {account.role || 'student'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          ) : null}

        </section>
      </div>
    </main>
  )
}
