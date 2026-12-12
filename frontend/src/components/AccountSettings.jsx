import { useState } from 'react'
import PasswordInput from './PasswordInput'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

async function accountRequest(method, body) {
  const response = await fetch(`${API_BASE}/api/users/account`, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.message || 'Something went wrong.')
  return data
}

const input =
  'mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#800000] dark:border-white/10 dark:bg-[#1f1414] dark:text-white'
const card =
  'rounded-2xl border bg-white p-5 shadow-sm dark:bg-[#2b1717] sm:p-6'

export default function AccountSettings({ user, onUserUpdated }) {
  const isStudent = user?.role === 'student'

  const [form, setForm] = useState({
    email: user?.email || '',
    student_id: user?.student_id || '',
    year_level: user?.year_level || 1,
    section: user?.section || 'BSIT 1-1',
    current_password: '',
  })
  const [deletePassword, setDeletePassword] = useState('')
  const [confirmText, setConfirmText] = useState('')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState('')
  const [saveError, setSaveError] = useState('')
  const [deleteError, setDeleteError] = useState('')

  function update(e) {
    const { name, value } = e.target
    setForm((previous) => ({
      ...previous,
      [name]: value,
      // A new year level needs a matching section
      ...(name === 'year_level' ? { section: `BSIT ${value}-1` } : {}),
    }))
  }

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setSaved('')
    setSaveError('')

    try {
      const data = await accountRequest('PUT', form)
      onUserUpdated?.(data.user)
      setForm((previous) => ({ ...previous, current_password: '' }))
      setSaved(data.message)
    } catch (err) {
      setSaveError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function remove(e) {
    e.preventDefault()
    setBusy(true)
    setDeleteError('')

    try {
      await accountRequest('DELETE', { current_password: deletePassword })
      // Full reload so the app forgets the deleted user
      window.location.assign('/register')
    } catch (err) {
      setDeleteError(err.message)
      setBusy(false)
    }
  }

  return (
    <>
      <section className={`${card} border-[#800000]/10 dark:border-white/10`}>
        <h2 className="text-lg font-extrabold">Login Details</h2>
        <p className="mb-4 text-sm text-stone-500 dark:text-stone-400">
          Enter your current password to save changes.
        </p>

        {saved && <p role="status" className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">{saved}</p>}
        {saveError && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{saveError}</p>}

        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Email Address
              <input type="email" name="email" value={form.email} onChange={update} required className={input} />
            </label>

            {isStudent && (
              <>
                <label className="block text-sm font-semibold">
                  Student ID
                  <input name="student_id" value={form.student_id} onChange={update} required maxLength={30} className={input} />
                </label>

                <label className="block text-sm font-semibold">
                  Year Level
                  <select name="year_level" value={form.year_level} onChange={update} className={input}>
                    {[1, 2, 3, 4].map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </label>

                <label className="block text-sm font-semibold">
                  Section
                  <select name="section" value={form.section} onChange={update} className={input}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
                      const value = `BSIT ${form.year_level}-${n}`
                      return <option key={value} value={value}>{value}</option>
                    })}
                  </select>
                </label>
              </>
            )}

            <label className="block text-sm font-semibold">
              Current Password
              <PasswordInput name="current_password" autoComplete="current-password" value={form.current_password} onChange={update} required className={input} />
            </label>
          </div>

          <button type="submit" disabled={busy} className="rounded-xl bg-[#800000] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#600000] disabled:opacity-50">
            Save Login Details
          </button>
        </form>
      </section>

      <section className={`${card} border-red-300`}>
        <h2 className="text-lg font-extrabold text-red-700 dark:text-red-300">Delete Account</h2>
        <p className="mb-4 text-sm text-stone-500 dark:text-stone-400">
          This cannot be undone. Projects you submitted stay and show “Former member”.
          {user?.role === 'teacher' && ' You will need a new teacher code to register again.'}
        </p>

        {deleteError && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{deleteError}</p>}

        <form onSubmit={remove} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Current Password
              <PasswordInput autoComplete="current-password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} required className={input} />
            </label>
            <label className="block text-sm font-semibold">
              Type DELETE to confirm
              <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} className={input} />
            </label>
          </div>

          <button type="submit" disabled={busy || confirmText !== 'DELETE'} className="rounded-xl bg-red-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-800 disabled:opacity-50">
            Delete My Account
          </button>
        </form>
      </section>
    </>
  )
}