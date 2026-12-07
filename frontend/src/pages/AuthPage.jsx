import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Terminal } from 'lucide-react'
import { authRequest } from '../auth'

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
    'w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/50 outline-none transition focus:border-[#F5D76E] focus:ring-2 focus:ring-[#F5D76E]/20'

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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#510000] px-4 py-10">

      {/* PUP-inspired background */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#800000] via-[#570000] to-[#260000]" />

      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full border border-[#F5D76E]/20" />
      <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full border border-[#F5D76E]/15" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[500px] w-[500px] rounded-full border border-[#F5D76E]/20" />
      <div className="pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full border border-[#F5D76E]/15" />

      <div className="pointer-events-none absolute inset-0 opacity-[0.09]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(34,211,238,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,.5) 1px, transparent 1px)',
          backgroundSize: '45px 45px',
        }}
      />

      {/* Glass login card */}
      <section className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#F5D76E]/30 bg-white/[0.09] shadow-2xl shadow-black/40 backdrop-blur-2xl md:grid-cols-2">

        {/* Left branding panel */}
        <div className="hidden flex-col justify-between border-r border-white/10 bg-black/10 p-10 text-white md:flex">
          <div>
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-[#F5D76E]/30 bg-white/10 p-3">
              <img
                src={LOGO}
                alt="PUP Logo"
                className="h-full w-full object-contain"
              />
            </div>

            <p className="mt-10 text-sm font-bold tracking-[0.25em] text-[#F5D76E]">
              PUP CALAUAN · BSIT
            </p>

            <h1 className="mt-5 text-4xl font-black leading-tight">
              BSIT Project Showcase
            </h1>

            <div className="mt-5 h-1 w-20 rounded-full bg-[#F5D76E]" />

            <p className="mt-6 max-w-sm leading-7 text-white/70">
              Showcase your BSIT projects, discover what your fellow
              students are building, and grow your developer portfolio.
            </p>
          </div>

          <p className="text-xs tracking-wide text-white/50">
            Polytechnic University of the Philippines · Calauan Campus
          </p>
        </div>

        {/* Form panel */}
        <div className="p-7 sm:p-10 md:p-12">

          <div className="mb-8 flex items-center gap-4 md:hidden">
            <img
              src={LOGO}
              alt="PUP Logo"
              className="h-14 w-14 rounded-xl bg-white/10 p-1 object-contain"
            />
            <div>
              <p className="font-extrabold tracking-wide text-[#F5D76E]">
                PUP CALAUAN
              </p>
              <p className="text-xs text-white/60">
                BSIT Project Showcase
              </p>
            </div>
          </div>

          <div className="mb-8">
            <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-[#F5D76E]/30 bg-[#F5D76E]/10 text-[#F5D76E]">
              <Terminal size={28} />
            </div>

            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F5D76E]">
              {register ? 'Join as a BSIT student' : 'Welcome'}
            </p>

            <h2 className="text-3xl font-extrabold text-white">
              {register ? 'Create Account' : 'Welcome Back'}
            </h2>

            <p className="mt-2 text-sm text-white/60">
              {register
                ? 'For PUP Calauan BSIT students. Create your account to start showcasing your projects.'
                : 'Sign in to access the BSIT Project Showcase.'}
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="mb-5 rounded-xl border border-red-300/20 bg-red-500/10 p-3 text-sm text-red-200"
            >
              {error}
            </p>
          )}

          <form onSubmit={submit} className="space-y-5">

            {register && (
              <label className="block text-sm font-semibold text-white/90">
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

            <label className="block text-sm font-semibold text-white/90">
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
                className="text-sm font-semibold text-white/90"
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
                  className="absolute right-4 top-3.5 text-white/60 transition hover:text-[#F5D76E]"
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {register && (
              <label className="block text-sm font-semibold text-white/90">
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
              className="w-full rounded-xl bg-[#F5D76E] py-3.5 font-extrabold text-[#510000] shadow-lg shadow-black/20 transition hover:bg-[#ffe58b] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy
                ? 'Please wait...'
                : register
                  ? 'CREATE ACCOUNT'
                  : 'SIGN IN'}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-white/60">
            {register
              ? 'Already have an account?'
              : "Don't have an account?"}{' '}

            <Link
              to={register ? '/login' : '/register'}
              className="font-bold text-[#F5D76E] hover:underline"
            >
              {register ? 'Sign In' : 'Register'}
            </Link>
          </p>

        </div>
      </section>
    </main>
  )
}