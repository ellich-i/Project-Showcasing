import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Terminal } from 'lucide-react'
import { authRequest } from '../auth'
import ThemeToggle from '../components/ThemeToggle'

const LOGO = 'https://www.pup.edu.ph/resources/images/logo200.png'

export default function AuthPage({ register = false, onLogin }) {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm: '',
  })

  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const field =
    'w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted/70 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20'

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function submit(e) {
    e.preventDefault()
    setError('')

    if (register && form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }

    setBusy(true)

    try {
      const { full_name, email, password } = form

      const data = await authRequest(
        register ? 'register' : 'login',
        register
          ? { full_name, email, password }
          : { email, password }
      )

      if (register) {
        navigate('/login', { state: { registered: true } })
      } else {
        onLogin(data.user)
      }
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Please check the backend.'
          : err.message
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-app px-4 py-10">

      {/* Theme toggle (top right) */}
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      {/* Thin maroon + gold bar at the very top */}
      <div className="absolute inset-x-0 top-0 h-1.5 bg-primary" />
      <div className="absolute inset-x-0 top-1.5 h-0.5 bg-gold" />

      <section className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-line bg-surface shadow-xl shadow-black/5 md:grid-cols-[2fr_3fr]">

        {/* Left branding panel (maroon accent only here) */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-[#800000] to-[#5a0000] p-10 text-white md:flex">
          <div>
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-2.5 shadow-md">
              <img
                src={LOGO}
                alt="PUP Logo"
                className="h-full w-full object-contain"
              />
            </div>

            <p className="mt-10 text-xs font-bold tracking-[0.25em] text-accent-300">
              PUP CALAUAN · BSIT
            </p>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight">
              BSIT Project Showcase
            </h1>

            <div className="mt-5 h-1 w-16 rounded-full bg-accent-400" />

            <p className="mt-6 max-w-xs text-sm leading-7 text-white/80">
              Showcase your BSIT projects, discover what your fellow
              students are building, and grow your developer portfolio.
            </p>
          </div>

          <p className="text-xs tracking-wide text-white/60">
            Polytechnic University of the Philippines · Calauan Campus
          </p>
        </div>

        {/* Form panel (clean white) */}
        <div className="p-7 sm:p-10 md:p-12">

          {/* Mobile logo header */}
          <div className="mb-8 flex items-center gap-4 md:hidden">
            <img
              src={LOGO}
              alt="PUP Logo"
              className="h-14 w-14 object-contain"
            />
            <div>
              <p className="font-extrabold tracking-wide text-primary">
                PUP CALAUAN
              </p>
              <p className="text-xs text-ink-muted">
                BSIT Project Showcase
              </p>
            </div>
          </div>

          <div className="mb-8">
            <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
              <Terminal size={24} />
            </div>

            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-gold">
              {register ? 'Join as a BSIT student' : 'Welcome'}
            </p>

            <h2 className="text-3xl font-extrabold text-ink">
              {register ? 'Create Account' : 'Welcome Back'}
            </h2>

            <p className="mt-2 text-sm text-ink-muted">
              {register
                ? 'For PUP Calauan BSIT students. Create your account to start showcasing your projects.'
                : 'Sign in to access the BSIT Project Showcase.'}
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
            >
              {error}
            </p>
          )}

          <form onSubmit={submit} className="space-y-5">

            {register && (
              <label className="block text-sm font-semibold text-ink">
                Full Name
                <input
                  className={`${field} mt-2`}
                  name="full_name"
                  value={form.full_name}
                  onChange={update}
                  maxLength={150}
                  autoComplete="name"
                  placeholder="Enter your full name"
                  required
                />
              </label>
            )}

            <label className="block text-sm font-semibold text-ink">
              Email Address
              <input
                className={`${field} mt-2`}
                name="email"
                type="email"
                value={form.email}
                onChange={update}
                autoComplete="email"
                placeholder="Enter your email"
                required
              />
            </label>

            <div>
              <label
                htmlFor="password"
                className="text-sm font-semibold text-ink"
              >
                Password
              </label>

              <div className="relative mt-2">
                <input
                  id="password"
                  className={`${field} pr-12`}
                  name="password"
                  type={show ? 'text' : 'password'}
                  value={form.password}
                  onChange={update}
                  minLength={register ? 8 : undefined}
                  autoComplete={register ? 'new-password' : 'current-password'}
                  placeholder="Enter your password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  className="absolute right-4 top-3.5 text-ink-muted transition hover:text-primary"
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {register && (
              <label className="block text-sm font-semibold text-ink">
                Confirm Password
                <input
                  className={`${field} mt-2`}
                  name="confirm"
                  type="password"
                  value={form.confirm}
                  onChange={update}
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  required
                />
              </label>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-primary py-3.5 text-sm font-bold tracking-wide text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy
                ? 'Please wait...'
                : register
                  ? 'CREATE ACCOUNT'
                  : 'SIGN IN'}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-ink-muted">
            {register
              ? 'Already have an account?'
              : "Don't have an account?"}{' '}

            <Link
              to={register ? '/login' : '/register'}
              className="font-bold text-primary hover:underline dark:text-accent-400"
            >
              {register ? 'Sign In' : 'Register'}
            </Link>
          </p>

        </div>
      </section>
    </main>
  )
}