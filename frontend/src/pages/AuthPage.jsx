import { useState } from 'react'
import {
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom'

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

const LOGO =
  'https://www.pup.edu.ph/resources/images/logo200.png'

const YEARS = [
  { value: 1, label: '1st' },
  { value: 2, label: '2nd' },
  { value: 3, label: '3rd' },
  { value: 4, label: '4th' },
]

const SECTIONS_PER_YEAR = {
  1: 2,
  2: 2,
  3: 2,
  4: 2,
}

const sectionsFor = (year) =>
  Array.from(
    { length: SECTIONS_PER_YEAR[year] || 0 },
    (_, i) => `BSIT ${year}-${i + 1}`
  )

const FEATURES = [
  {
    icon: UserRound,
    title: 'Student profile',
    text: 'Your year, section and projects in one place.',
  },
  {
    icon: ShieldCheck,
    title: 'Teacher approval',
    text: 'Teachers review projects before they go live.',
  },
  {
    icon: LayoutGrid,
    title: 'Project gallery',
    text: 'See what your fellow BSIT students built.',
  },
]

function GroupTitle({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon size={16} />
      </span>

      <h3 className="text-sm font-bold text-ink">
        {children}
      </h3>
    </div>
  )
}

export default function AuthPage({
  register = false,
  onLogin,
}) {
  const navigate = useNavigate()
  const location = useLocation()

  const [accountType, setAccountType] =
    useState('student')

  const [form, setForm] = useState({
    full_name: '',
    student_id: '',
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

  const [failedAttempts, setFailedAttempts] =
    useState(0)

  const [showResetNotice, setShowResetNotice] =
    useState(false)

  const isTeacher = accountType === 'teacher'
  const isAdmin = accountType === 'admin'
  const isStudent = accountType === 'student'

  const field =
    'mt-1.5 w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60'

  const label =
    'block text-sm font-semibold text-ink'

  function update(e) {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function changeAccountType(type) {
    setAccountType(type)
    setError('')
    setFailedAttempts(0)
    setShowResetNotice(false)

    setForm((previous) => ({
      ...previous,
      password: '',
      confirm: '',
    }))
  }

  async function submit(e) {
    e.preventDefault()
    setError('')

    // Confirm password
    if (
      register &&
      form.password !== form.confirm
    ) {
      setError('Passwords do not match.')
      return
    }

    // Validate student year and section
    if (
      isStudent &&
      (!form.year_level || !form.section)
    ) {
      setError(
        'Please choose your year level and section.'
      )
      return
    }

    // Validate Student ID during registration
    if (register && isStudent) {
      const studentId =
        form.student_id.trim().toUpperCase()

      if (!/^[A-Z0-9-]{1,30}$/.test(studentId)) {
        setError('Enter a valid Student ID.')
        return
      }
    }

    setBusy(true)

    try {
      let body

      // REGISTRATION
      if (register) {
        if (isTeacher) {
          body = {
            full_name: form.full_name.trim(),
            email: form.email.trim(),
            password: form.password,
            account_type: 'teacher',
            teacher_code: form.teacher_code,
          }
        } else {
          body = {
            full_name: form.full_name.trim(),
            student_id: form.student_id
              .trim()
              .toUpperCase(),
            email: form.email.trim(),
            password: form.password,
            account_type: 'student',
            year_level: Number(form.year_level),
            section: form.section,
          }
        }
      } else {
        // LOGIN
        if (isStudent) {
          body = {
            email: form.email.trim(),
            password: form.password,
            account_type: 'student',
            year_level: Number(form.year_level),
            section: form.section,
          }
        } else {
          body = {
            email: form.email.trim(),
            password: form.password,
            account_type: accountType,
          }
        }
      }

      const data = await authRequest(
        register ? 'register' : 'login',
        body
      )

      if (register) {
        navigate('/login', {
          state: {
            registered: true,
          },
        })
      } else {
        onLogin(data.user)
      }
    } catch (err) {
      if (
        !register &&
        err.message !== 'Failed to fetch'
      ) {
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
    `flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-bold transition ${
      active
        ? 'bg-primary text-white shadow-sm'
        : 'text-ink-muted hover:text-ink'
    }`

  // YEAR LEVEL
  const yearField = (
    <div>
      <p className={label}>Year level</p>

      <div className="mt-1.5 grid grid-cols-4 gap-1.5">
        {YEARS.map((year) => {
          const selected =
            Number(form.year_level) === year.value

          return (
            <button
              key={year.value}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                setForm((previous) => ({
                  ...previous,
                  year_level: year.value,
                  section: '',
                }))
              }
              className={`rounded-xl border py-2.5 text-sm font-extrabold transition ${
                selected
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

  // SECTION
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
          {form.year_level
            ? 'Choose your section'
            : 'Choose year level first'}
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

  // PASSWORD INPUT
  const passwordInput = (
    id,
    name,
    placeholder,
    autoComplete,
    minLength
  ) => (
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
        aria-label={
          show ? 'Hide password' : 'Show password'
        }
        className="absolute right-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-ink-muted transition hover:text-primary"
      >
        {show ? (
          <EyeOff size={18} />
        ) : (
          <Eye size={18} />
        )}
      </button>
    </div>
  )

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-app px-4 py-8">

      {/* THEME TOGGLE */}
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      {/* TOP MAROON AND GOLD BAR */}
      <div className="absolute inset-x-0 top-0 h-1.5 bg-primary" />

      <div className="absolute inset-x-0 top-1.5 h-0.5 bg-gold" />

      <section className="grid w-full max-w-6xl overflow-hidden rounded-2xl border border-line bg-surface shadow-xl shadow-black/5 md:grid-cols-[5fr_7fr]">

        {/* LEFT PANEL */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-[#800000] to-[#5a0000] p-9 text-white md:flex">

          <div>
            {/* UNIVERSITY LOGO */}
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
              {register
                ? 'Student & teacher access'
                : 'Welcome back'}
            </p>

            <h1 className="mt-3 text-4xl font-extrabold leading-tight lg:text-5xl">
              BSIT Project Showcase
            </h1>

            <div className="mt-5 h-1 w-16 rounded-full bg-[#ecc44f]" />

            <p className="mt-5 max-w-sm text-sm leading-7 text-white/80">
              Showcase your BSIT projects, discover what
              your fellow students are building, and
              grow your developer portfolio.
            </p>
          </div>

          {/* FEATURE CARDS */}
          <div className="mt-8 space-y-2.5">
            {FEATURES.map(
              ({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/10 px-4 py-2.5"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/15 text-[#ecc44f]">
                    <Icon size={18} />
                  </span>

                  <div>
                    <p className="text-sm font-bold">
                      {title}
                    </p>

                    <p className="text-xs text-white/70">
                      {text}
                    </p>
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="p-6 sm:p-9">

          {/* MOBILE HEADER */}
          <div className="mb-6 flex items-center gap-3 md:hidden">
            <img
              src={LOGO}
              alt="PUP Logo"
              className="h-12 w-12 object-contain"
            />

            <div>
              <p className="text-sm font-extrabold leading-snug text-primary">
                Polytechnic University of the
                Philippines – Calauan
              </p>

              <p className="text-xs text-ink-muted">
                BSIT Project Showcase
              </p>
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

          {/* REGISTRATION SUCCESS */}
          {!register &&
            location.state?.registered && (
              <p
                role="status"
                className="mt-4 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-300"
              >
                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                Account created! You can now sign in.
              </p>
            )}

          {/* ERROR MESSAGE */}
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
            >
              {error}
            </p>
          )}

          {/* STUDENT / TEACHER SWITCH */}
          {!isAdmin && (
            <div className="mt-5 flex gap-1 rounded-xl border border-line bg-surface-muted p-1">

              <button
                type="button"
                onClick={() =>
                  changeAccountType('student')
                }
                className={tabClass(isStudent)}
              >
                <GraduationCap size={16} />
                BSIT Student
              </button>

              <button
                type="button"
                onClick={() =>
                  changeAccountType('teacher')
                }
                className={tabClass(isTeacher)}
              >
                <ShieldCheck size={16} />
                Teacher
              </button>

            </div>
          )}

          <form
            onSubmit={submit}
            className="mt-5 space-y-4"
          >

            {/* STUDENT LOGIN: YEAR AND SECTION */}
            {!register && isStudent && (
              <div className="grid gap-3 sm:grid-cols-2">
                {yearField}
                {sectionField}
              </div>
            )}

            {/* REGISTRATION: PERSONAL DETAILS */}
            {register && (
              <div className="space-y-3">

                <GroupTitle icon={UserRound}>
                  Personal details
                </GroupTitle>

                <div className="grid gap-3 sm:grid-cols-2">

                  {/* FULL NAME */}
                  <label
                    className={`${label} ${
                      isTeacher
                        ? ''
                        : 'sm:col-span-2'
                    }`}
                  >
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

                  {/* STUDENT ID */}
                  {isStudent && (
                    <label
                      className={`${label} sm:col-span-2`}
                    >
                      Student ID

                      <input
                        className={field}
                        name="student_id"
                        type="text"
                        value={form.student_id}
                        onChange={update}
                        maxLength={30}
                        autoComplete="off"
                        placeholder="Enter your student number"
                        required
                      />

                      <span className="mt-1 block text-xs font-normal text-ink-muted">
                        Enter your official student number.
                      </span>
                    </label>
                  )}

                  {/* TEACHER ACCESS CODE */}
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

                  {/* STUDENT YEAR AND SECTION */}
                  {isStudent && (
                    <>
                      {yearField}
                      {sectionField}
                    </>
                  )}

                </div>

                {isTeacher && (
                  <p className="text-xs text-ink-muted">
                    Teacher accounts review and approve
                    student projects. Ask your department
                    for the access code.
                  </p>
                )}

              </div>
            )}

            {/* EMAIL OR STUDENT ID */}
            <div
              className={
                register
                  ? 'space-y-3 border-t border-line pt-4'
                  : ''
              }
            >

              {register && (
                <GroupTitle icon={Mail}>
                  Contact
                </GroupTitle>
              )}

              <label className={label}>

                {!register && isStudent
                  ? 'Email or Student ID'
                  : 'Email address'}

                <input
                  className={field}
                  name="email"
                  type={
                    !register && isStudent
                      ? 'text'
                      : 'email'
                  }
                  value={form.email}
                  onChange={update}
                  autoComplete={
                    !register
                      ? 'username'
                      : 'email'
                  }
                  placeholder={
                    !register && isStudent
                      ? 'Enter email or Student ID'
                      : 'Enter your email'
                  }
                  required
                />

              </label>
            </div>

            {/* PASSWORD */}
            <div
              className={
                register
                  ? 'space-y-3 border-t border-line pt-4'
                  : ''
              }
            >

              {register && (
                <GroupTitle icon={Lock}>
                  Account security
                </GroupTitle>
              )}

              <div
                className={`grid gap-3 ${
                  register
                    ? 'sm:grid-cols-2'
                    : ''
                }`}
              >

                <div>
                  <label
                    htmlFor="password"
                    className={label}
                  >
                    Password
                  </label>

                  {passwordInput(
                    'password',
                    'password',
                    register
                      ? 'At least 8 characters'
                      : 'Enter your password',
                    register
                      ? 'new-password'
                      : 'current-password',
                    register ? 8 : undefined
                  )}
                </div>

                {register && (
                  <div>
                    <label
                      htmlFor="confirm"
                      className={label}
                    >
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

            {/* RESET PASSWORD */}
            {!register &&
              !isAdmin &&
              failedAttempts >= 2 && (
                <div className="space-y-2">

                  <button
                    type="button"
                    onClick={() =>
                      setShowResetNotice(true)
                    }
                    className="text-sm font-bold text-primary hover:underline dark:text-accent-400"
                  >
                    Reset password
                  </button>

                  {showResetNotice && (
                    <p
                      role="status"
                      className="rounded-xl border border-line bg-surface-muted p-3 text-sm text-ink-muted"
                    >
                      Please contact your administrator
                      to reset your password.
                    </p>
                  )}

                </div>
              )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold tracking-wide text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >

              {register ? (
                <UserPlus size={18} />
              ) : (
                <LogIn size={18} />
              )}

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

          {/* LOGIN / REGISTER LINK */}
          {!isAdmin && (
            <p className="mt-5 text-center text-sm text-ink-muted">

              {register
                ? 'Already registered?'
                : "Don't have an account?"}{' '}

              <Link
                to={
                  register
                    ? '/login'
                    : '/register'
                }
                className="font-bold text-primary hover:underline dark:text-accent-400"
              >
                {register
                  ? 'Login to your account'
                  : 'Register'}
              </Link>

            </p>
          )}

          {/* ADMIN LOGIN LINK */}
          {!register && (
            <p className="mt-3 text-center text-xs text-ink-muted">

              {isAdmin ? (
                <button
                  type="button"
                  onClick={() =>
                    changeAccountType('student')
                  }
                  className="font-bold text-primary hover:underline dark:text-accent-400"
                >
                  Back to regular sign in
                </button>
              ) : (
                <>
                  Administrator?{' '}

                  <button
                    type="button"
                    onClick={() =>
                      changeAccountType('admin')
                    }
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