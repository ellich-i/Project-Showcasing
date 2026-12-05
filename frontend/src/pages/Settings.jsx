
import { useEffect, useRef, useState } from 'react'
import {
  UserRound,
  Camera,
  Mail,
  Lock,
  ShieldCheck,
  Save,
  Upload,
  CheckCircle,
  AlertCircle,
  KeyRound,
} from 'lucide-react'

const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}/api/users${path}`, {
    credentials: 'include',
    ...options,
  })

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json')
    ? await response.json()
    : {}

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong.')
  }

  return data
}

export default function Settings({ user, onUserUpdated }) {
  const fileRef = useRef(null)

  const [profile, setProfile] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    role: user?.role || 'student',
    avatar_url: user?.avatar_url || null,
  })

  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)

  const [password, setPassword] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  })

  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')

  useEffect(() => {
    setProfile({
      full_name: user?.full_name || '',
      email: user?.email || '',
      bio: user?.bio || '',
      role: user?.role || 'student',
      avatar_url: user?.avatar_url || null,
    })
  }, [user])

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview)
    }
  }, [avatarPreview])

  function updateProfile(e) {
    setProfile((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }))
  }

  function chooseAvatar(e) {
    const file = e.target.files?.[0]

    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPG, PNG, or WEBP image.')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Profile picture must be 2 MB or smaller.')
      return
    }

    setError('')
    setMessage('')
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  async function saveProfile(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      const data = await apiRequest('/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: profile.full_name,
          bio: profile.bio,
        }),
      })

      setProfile((previous) => ({
        ...previous,
        ...data.user,
      }))

      onUserUpdated?.(data.user)
      setMessage('Your profile has been updated successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function uploadAvatar() {
    if (!avatarFile) {
      setError('Please choose an image first.')
      return
    }

    setUploading(true)
    setError('')
    setMessage('')

    try {
      const formData = new FormData()
      formData.append('avatar', avatarFile)

      const data = await apiRequest('/avatar', {
        method: 'PUT',
        body: formData,
      })

      setProfile((previous) => ({
        ...previous,
        ...data.user,
      }))

      onUserUpdated?.(data.user)

      setAvatarFile(null)
      setMessage('Profile picture updated successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  async function changePassword(e) {
    e.preventDefault()

    setPasswordError('')
    setPasswordMessage('')

    if (password.new_password !== password.confirm_password) {
      setPasswordError('New passwords do not match.')
      return
    }

    if (password.new_password.length < 8) {
      setPasswordError('New password must contain at least 8 characters.')
      return
    }

    setChangingPassword(true)

    try {
      const data = await apiRequest('/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          current_password: password.current_password,
          new_password: password.new_password,
        }),
      })

      setPassword({
        current_password: '',
        new_password: '',
        confirm_password: '',
      })

      setPasswordMessage(data.message || 'Password changed successfully.')
    } catch (err) {
      setPasswordError(err.message)
    } finally {
      setChangingPassword(false)
    }
  }

  const avatarUrl = avatarPreview ||
    (profile.avatar_url
      ? `${API_BASE}${profile.avatar_url}`
      : null)

  const inputStyle =
    'mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#800000] focus:ring-2 focus:ring-[#800000]/10 dark:border-white/10 dark:bg-[#1f1414] dark:text-white'

  return (
    <main className="min-h-screen bg-[#fffaf0] px-4 py-10 text-slate-900 dark:bg-[#180909] dark:text-white sm:px-6">

      <div className="mx-auto max-w-5xl">

        {/* Page Header */}
        <div className="mb-8">
          <p className="text-sm font-bold tracking-widest text-[#800000] dark:text-[#F5D76E]">
            PUP CALAUAN CAMPUS
          </p>

          <h1 className="mt-2 text-3xl font-black">
            Account Settings
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Manage your profile information and account security.
          </p>
        </div>

        {/* Notifications */}
        {message && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle size={20} />
            {message}
          </div>
        )}

        {error && (
          <div role="alert" className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Profile Picture */}
        <section
          id="profile"
          className="mb-6 rounded-2xl border border-[#800000]/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#2b1717] sm:p-8"
        >
          <div className="mb-6 flex items-center gap-3">
            <UserRound className="text-[#800000] dark:text-[#F5D76E]" size={24} />

            <div>
              <h2 className="text-xl font-extrabold">
                My Profile
              </h2>

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Your public account information.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div className="relative">
              <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-full border-4 border-[#D4AF37] bg-[#800000] text-3xl font-bold text-white">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Profile picture"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  profile.full_name?.charAt(0)?.toUpperCase() || 'U'
                )}
              </div>
            </div>

            <div className="flex-1">
              <h3 className="text-lg font-bold">
                {profile.full_name}
              </h3>

              <p className="text-sm text-slate-500">
                {profile.email}
              </p>

              <span className="mt-2 inline-flex rounded-full bg-[#800000]/10 px-3 py-1 text-xs font-bold capitalize text-[#800000] dark:text-[#F5D76E]">
                {profile.role}
              </span>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#800000] px-4 py-2 text-sm font-semibold text-[#800000] hover:bg-[#800000]/5 dark:border-[#F5D76E] dark:text-[#F5D76E]"
                >
                  <Camera size={16} />
                  Choose Picture
                </button>

                {avatarFile && (
                  <button
                    type="button"
                    onClick={uploadAvatar}
                    disabled={uploading}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#800000] px-4 py-2 text-sm font-semibold text-white hover:bg-[#600000] disabled:opacity-50"
                  >
                    <Upload size={16} />
                    {uploading ? 'Uploading...' : 'Upload Picture'}
                  </button>
                )}
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={chooseAvatar}
                className="hidden"
              />

              <p className="mt-2 text-xs text-slate-500">
                JPG, PNG, or WEBP. Maximum 2 MB.
              </p>
            </div>
          </div>
        </section>

        {/* Personal Information */}
        <section className="mb-6 rounded-2xl border border-[#800000]/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#2b1717] sm:p-8">

          <div className="mb-6 flex items-center gap-3">
            <UserRound className="text-[#800000] dark:text-[#F5D76E]" size={24} />

            <div>
              <h2 className="text-xl font-extrabold">
                Personal Information
              </h2>

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Update your name and introduction.
              </p>
            </div>
          </div>

          <form onSubmit={saveProfile} className="space-y-5">

            <label className="block text-sm font-semibold">
              Full Name
              <input
                name="full_name"
                value={profile.full_name}
                onChange={updateProfile}
                maxLength={150}
                required
                className={inputStyle}
              />
            </label>

            <label className="block text-sm font-semibold">
              Email Address
              <div className="relative">
                <input
                  type="email"
                  value={profile.email}
                  disabled
                  className={`${inputStyle} cursor-not-allowed bg-slate-100 pr-11 dark:bg-black/20`}
                />

                <Mail
                  className="absolute right-4 top-5 text-slate-400"
                  size={18}
                />
              </div>

              <span className="mt-2 block text-xs font-normal text-slate-500">
                Your registered email address is currently read-only.
              </span>
            </label>

            <label className="block text-sm font-semibold">
              About Me / Bio
              <textarea
                name="bio"
                value={profile.bio}
                onChange={updateProfile}
                maxLength={300}
                rows={4}
                placeholder="Tell the community something about yourself..."
                className={inputStyle}
              />

              <span className="mt-1 block text-right text-xs font-normal text-slate-500">
                {profile.bio.length}/300
              </span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#800000] px-6 py-3 font-bold text-white transition hover:bg-[#600000] disabled:opacity-50"
            >
              <Save size={17} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>

          </form>
        </section>

        {/* Account Information */}
        <section className="mb-6 rounded-2xl border border-[#800000]/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#2b1717] sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <ShieldCheck className="text-[#800000] dark:text-[#F5D76E]" size={24} />

            <div>
              <h2 className="text-xl font-extrabold">
                Account Information
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Basic details about your account.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-black/20">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Account ID
              </p>
              <p className="mt-2 font-bold">#{user?.id || '—'}</p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-black/20">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Account Role
              </p>
              <p className="mt-2 font-bold capitalize">
                {profile.role}
              </p>
            </div>
          </div>
        </section>

        {/* Change Password */}
        <section
          id="security"
          className="rounded-2xl border border-[#800000]/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#2b1717] sm:p-8"
        >
          <div className="mb-6 flex items-center gap-3">
            <Lock className="text-[#800000] dark:text-[#F5D76E]" size={24} />

            <div>
              <h2 className="text-xl font-extrabold">
                Change Password
              </h2>

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Keep your account secure with a strong password.
              </p>
            </div>
          </div>

          {passwordMessage && (
            <p className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">
              {passwordMessage}
            </p>
          )}

          {passwordError && (
            <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {passwordError}
            </p>
          )}

          <form onSubmit={changePassword} className="space-y-5">

            <label className="block text-sm font-semibold">
              Current Password
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password.current_password}
                onChange={(e) =>
                  setPassword({
                    ...password,
                    current_password: e.target.value,
                  })
                }
                className={inputStyle}
              />
            </label>

            <label className="block text-sm font-semibold">
              New Password
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
                value={password.new_password}
                onChange={(e) =>
                  setPassword({
                    ...password,
                    new_password: e.target.value,
                  })
                }
                className={inputStyle}
              />
            </label>

            <label className="block text-sm font-semibold">
              Confirm New Password
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
                value={password.confirm_password}
                onChange={(e) =>
                  setPassword({
                    ...password,
                    confirm_password: e.target.value,
                  })
                }
                className={inputStyle}
              />
            </label>

            <button
              type="submit"
              disabled={changingPassword}
              className="inline-flex items-center gap-2 rounded-xl bg-[#800000] px-6 py-3 font-bold text-white transition hover:bg-[#600000] disabled:opacity-50"
            >
              <KeyRound size={17} />
              {changingPassword ? 'Updating...' : 'Update Password'}
            </button>

          </form>
        </section>

      </div>
    </main>
  )
}
