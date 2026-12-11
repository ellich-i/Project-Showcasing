import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  UserRound,
  Mail,
  Lock,
  UserPlus,
  LogIn,
  LayoutGrid,
} from 'lucide-react'
import { authRequest } from '../auth'
import ThemeToggle from '../components/ThemeToggle'

const LOGO = 'https://www.pup.edu.ph/resources/images/logo200.png'

const YEARS = [
  { value: 1, label: '1st' },
  { value: 2, label: '2nd' },
  { value: 3, label: '3rd' },
  { value: 4, label: '4th' },
]

// Ilan ang sections kada year. Palitan ang number kung iba ang bilang.
const SECTIONS_PER_YEAR = { 1: 2, 2: 2, 3: 2, 4: 2 }

// Gumagawa ng: BSIT 1-1, BSIT 1-2, BSIT 2-1, ...
const sectionsFor = (year) =>
  Array.from(
    { length: SECTIONS_PER_YEAR[year] || 0 },
    (_, i) => `BSIT ${year}-${i + 1}`
  )

// Mga cards sa kaliwang baba
const FEATURES = [
  { icon: UserRound, title: 'Student profile', text: 'Your year, section and projects in one place.' },
  { icon: ShieldCheck, title: 'Teacher approval', text: 'Teachers review projects before they go live.' },
  { icon: LayoutGrid, title: 'Project gallery', text: 'See what your fellow BSIT students built.' },
]

// Maliit na title ng bawat grupo sa form (Personal details, Contact, ...)
function GroupTitle({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon size={16} />
      </span>
      <h3 className="text-sm font-bold text-ink">{children}</h3>
    </div>
  )
}

export default function AuthPage({ register = false, onLogin }) {
  const navigate = useNavigate()
  const location = useLocation()

  // 'student' or 'teacher' (Register at Login)
  const [accountType, setAccountType] = useState('student')

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm: '',
    year_level: '',
    section: '',
    teacher_code: '',
  })

  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // Count wrong password attempts (login page only)
  const [failedAttempts, setFailedAttempts] = useState(0)

  // Show the "contact the admin" notice after clicking Reset password
  const [showResetNotice, setShowResetNotice] = useState(false)


  const isTeacher = accountType === 'teacher'

  const isAdmin = accountType === 'admin'
  const isStudent = accountType === 'student'

  const field =
    'mt-1.5 w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60'

  const label = 'block text-sm font-semibold text-ink'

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

    if (isStudent && (!form.year_level || !form.section)) {
      setError('Please choose your year level and section.')
      return
    }

    setBusy(true)

    try {
      const { full_name, email, password } = form

      // LOGIN: ipinapadala rin kung student o teacher (at year/section)
      let body = isStudent
        ? {
          email,
          password,
          account_type: 'student',
          year_level: Number(form.year_level),
          section: form.section,
        }
        : { email, password, account_type: accountType }

      if (register) {
        body = isTeacher
          ? {
            full_name,
            email,
            password,
            account_type: 'teacher',
            teacher_code: form.teacher_code,
          }
          : {
            full_name,
            email,
            password,
            account_type: 'student',
            year_level: Number(form.year_level),
            section: form.section,
          }
      }

      const data = await authRequest(register ? 'register' : 'login', body)

      if (register) {
        navigate('/login', { state: { registered: true } })
      } else {
        onLogin(data.user)
      }
    } catch (err) {
      // Count only real login failures, not network errors
      if (!register && err.message !== 'Failed to fetch') {
        setFailedAttempts((n) => n + 1)
      }

      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Please check the backend.'
          : err.message
      )
    } finally {
      setBusy(false)
    }
  }

  const tabClass = (active) =>
    `flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-bold transition ${active
      ? 'bg-primary text-white shadow-sm'
      : 'text-ink-muted hover:text-ink'
    }`

  // Year level buttons (ginagamit sa Register at Login)
  const yearField = (
    <div>
      <p className={label}>Year level</p>
      <div className="mt-1.5 grid grid-cols-4 gap-1.5">
        {YEARS.map((year) => {
          const selected = Number(form.year_level) === year.value

          return (
            <button
              key={year.value}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                setForm({
                  ...form,
                  year_level: year.value,
                  section: '',
                })
              }
              className={`rounded-xl border py-2.5 text-sm font-extrabold transition ${selected
                ? 'border-primary bg-primary text-white shadow-sm'
                : 'border-line bg-surface text-ink hover:border-primary/50'
                }`}
            >
              {year.label}
            </button>
          )
        })}
      </div>
    </div>
  )

  // Section dropdown (BSIT 1-1, 1-2, ...)
  const sectionField = (
    <label className={label}>
      Section
      <select
        className={field}
        name="section"
        value={form.section}
        onChange={update}
        disabled={!form.year_level}
        required
      >
        <option value="">
          {form.year_level ? 'Choose your section' : 'Choose year level first'}
        </option>

        {form.year_level &&
          sectionsFor(form.year_level).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
      </select>
    </label>
  )

  // Password input na may eye button
  const passwordInput = (id, name, placeholder, autoComplete, minLength) => (
    <div className="relative">
      <input
        id={id}
        className={`${field} pr-11`}
        name={name}
        type={show ? 'text' : 'password'}
        value={form[name]}
        onChange={update}
        minLength={minLength}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-ink-muted transition hover:text-primary"
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  )

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-app px-4 py-8">

      {/* Theme toggle (top right) */}
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      {/* Thin maroon + gold bar at the very top */}
      <div className="absolute inset-x-0 top-0 h-1.5 bg-primary" />
      <div className="absolute inset-x-0 top-1.5 h-0.5 bg-gold" />

      <section className="grid w-full max-w-6xl overflow-hidden rounded-2xl border border-line bg-surface shadow-xl shadow-black/5 md:grid-cols-[5fr_7fr]">

        {/* ================= LEFT PANEL ================= */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-[#800000] to-[#5a0000] p-9 text-white md:flex">
          <div>
            {/* Logo + University name */}
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-md">
                <img
                  src={LOGO}
                  alt="PUP Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="text-sm font-bold uppercase leading-snug tracking-wide">
                  Polytechnic University of the Philippines
                </p>
                <p className="text-sm font-semibold text-accent-300">
                  Calauan Campus
                </p>
              </div>
            </div>

            <p className="mt-12 text-xs font-bold uppercase tracking-[0.25em] text-accent-300">
              {register ? 'Student & teacher access' : 'Welcome back'}
            </p>

            <h1 className="mt-3 text-4xl font-extrabold leading-tight lg:text-5xl">
              BSIT Project Showcase
            </h1>

            <div className="mt-5 h-1 w-16 rounded-full bg-[#ecc44f]" />

            <p className="mt-5 max-w-sm text-sm leading-7 text-white/80">
              Showcase your BSIT projects, discover what your fellow
              students are building, and grow your developer portfolio.
            </p>
          </div>

          {/* Feature cards */}
          <div className="mt-8 space-y-2.5">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/10 px-4 py-2.5"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/15 text-[#ecc44f]">
                  <Icon size={18} />
                </span>
                <div>
                  <p className="text-sm font-bold">{title}</p>
                  <p className="text-xs text-white/70">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ================= RIGHT PANEL (FORM) ================= */}
        <div className="p-6 sm:p-9">

          {/* Mobile header */}
          <div className="mb-6 flex items-center gap-3 md:hidden">
            <img
              src={LOGO}
              alt="PUP Logo"
              className="h-12 w-12 object-contain"
            />
            <div>
              <p className="text-sm font-extrabold leading-snug text-primary">
                Polytechnic University of the Philippines – Calauan
              </p>
              <p className="text-xs text-ink-muted">BSIT Project Showcase</p>
            </div>
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
            {register ? 'Registration' : 'Login'}
          </p>
          <h2 className="mt-1 text-3xl font-extrabold text-ink">
            {register
              ? isTeacher
                ? 'Teacher information'
                : 'Student information'
              : isAdmin
                ? 'Administrator sign in'
                : 'Welcome Back'}
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted">
            {register
              ? 'Use your real details so your account can be verified by your teachers.'
              : isAdmin
                ? 'Authorized administrators only.'
                : 'Choose your account type, then sign in to the BSIT Project Showcase.'}
          </p>

          {/* Success message after registering */}
          {!register && location.state?.registered && (
            <p
              role="status"
              className="mt-4 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-300"
            >
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              Account created! You can now sign in.
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
            >
              {error}
            </p>
          )}

          {/* Student / Teacher switch (hidden in admin mode) */}
          {!isAdmin && (
            <div className="mt-5 flex gap-1 rounded-xl border border-line bg-surface-muted p-1">
              <button
                type="button"
                onClick={() => setAccountType('student')}
                className={tabClass(accountType === 'student')}
              >
                <GraduationCap size={16} />
                BSIT Student
              </button>

              <button
                type="button"
                onClick={() => setAccountType('teacher')}
                className={tabClass(accountType === 'teacher')}
              >
                <ShieldCheck size={16} />
                Teacher
              </button>
            </div>
          )}

          <form onSubmit={submit} className="mt-5 space-y-4">

            {/* ---------- LOGIN: year level + section (student lang) ---------- */}
            {!register && isStudent && (
              <div className="grid gap-3 sm:grid-cols-2">
                {yearField}
                {sectionField}
              </div>
            )}

            {/* ---------- REGISTER: PERSONAL DETAILS ---------- */}
            {register && (
              <div className="space-y-3">
                <GroupTitle icon={UserRound}>Personal details</GroupTitle>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className={`${label} ${isTeacher ? '' : 'sm:col-span-2'}`}>
                    Full name
                    <input
                      className={field}
                      name="full_name"
                      value={form.full_name}
                      onChange={update}
                      maxLength={150}
                      autoComplete="name"
                      placeholder="Enter your full name"
                      required
                    />
                  </label>

                  {/* Teacher: access code katabi ng full name */}
                  {isTeacher && (
                    <label className={label}>
                      Teacher access code
                      <input
                        className={field}
                        name="teacher_code"
                        value={form.teacher_code}
                        onChange={update}
                        autoComplete="off"
                        placeholder="Code from the BSIT department"
                        required
                      />
                    </label>
                  )}

                  {/* Student: year level + section magkatabi */}
                  {!isTeacher && (
                    <>
                      {yearField}
                      {sectionField}
                    </>
                  )}
                </div>

                {isTeacher && (
                  <p className="text-xs text-ink-muted">
                    Teacher accounts review and approve student projects. Ask
                    your department for the access code.
                  </p>
                )}
              </div>
            )}

            {/* ---------- CONTACT / EMAIL ---------- */}
            <div className={register ? 'space-y-3 border-t border-line pt-4' : ''}>
              {register && <GroupTitle icon={Mail}>Contact</GroupTitle>}

              <label className={label}>
                Email address
                <input
                  className={field}
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={update}
                  autoComplete="email"
                  placeholder="Enter your email"
                  required
                />
              </label>
            </div>

            {/* ---------- PASSWORD ---------- */}
            <div className={register ? 'space-y-3 border-t border-line pt-4' : ''}>
              {register && <GroupTitle icon={Lock}>Account security</GroupTitle>}

              <div className={`grid gap-3 ${register ? 'sm:grid-cols-2' : ''}`}>
                <div>
                  <label htmlFor="password" className={label}>
                    Password
                  </label>
                  {passwordInput(
                    'password',
                    'password',
                    register ? 'At least 8 characters' : 'Enter your password',
                    register ? 'new-password' : 'current-password',
                    register ? 8 : undefined
                  )}
                </div>

                {register && (
                  <div>
                    <label htmlFor="confirm" className={label}>
                      Confirm password
                    </label>
                    {passwordInput(
                      'confirm',
                      'confirm',
                      'Confirm your password',
                      'new-password',
                      undefined
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* ---------- RESET PASSWORD (login only, after 2 failed tries) ---------- */}
            {!register && !isAdmin && failedAttempts >= 2 && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowResetNotice(true)}
                  className="text-sm font-bold text-primary hover:underline dark:text-accent-400"
                >
                  Reset password
                </button>

                {showResetNotice && (
                  <p
                    role="status"
                    className="rounded-xl border border-line bg-surface-muted p-3 text-sm text-ink-muted"
                  >
                    Please contact your administrator to reset your password.
                  </p>
                )}
              </div>
            )}

            {/* ---------- SUBMIT ---------- */}
            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold tracking-wide text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {register ? <UserPlus size={18} /> : <LogIn size={18} />}
              {busy
                ? 'Please wait...'
                : register
                  ? isTeacher
                    ? 'Create teacher account'
                    : 'Create student account'
                  : isAdmin
                    ? 'Sign in as administrator'
                    : isTeacher
                      ? 'Sign in as teacher'
                      : 'Sign in as student'}
            </button>
          </form>

          {!isAdmin && (
            <p className="mt-5 text-center text-sm text-ink-muted">
              {register ? 'Already registered?' : "Don't have an account?"}{' '}
              <Link
                to={register ? '/login' : '/register'}
                className="font-bold text-primary hover:underline dark:text-accent-400"
              >
                {register ? 'Login to your account' : 'Register'}
              </Link>
            </p>
          )}

          {/* Small admin link (login page only) */}
          {!register && (
            <p className="mt-3 text-center text-xs text-ink-muted">
              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => {
                    setAccountType('student')
                    setError('')
                    setFailedAttempts(0)
                    setForm({ ...form, password: '' })
                  }}
                  className="font-bold text-primary hover:underline dark:text-accent-400"
                >
                  Back to regular sign in
                </button>
              ) : (
                <>
                  Administrator?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAccountType('admin')
                      setError('')
                      setFailedAttempts(0)
                      setShowResetNotice(false)
                      setForm({ ...form, password: '' })
                    }}
                    className="font-bold text-primary hover:underline dark:text-accent-400"
                  >
                    Sign in here
                  </button>
                </>
              )}
            </p>
          )}
        </div>
      </section>
    </main>
  )
}