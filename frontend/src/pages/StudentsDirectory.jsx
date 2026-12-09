import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Search } from 'lucide-react'
import PageHero from '../components/PageHero'
import StudentAvatar from '../components/StudentAvatar'
import { apiGet, yearSection } from '../api'

export default function StudentsDirectory() {
  const [search, setSearch] = useState('')
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    const timer = setTimeout(() => {
      apiGet(`/api/users/students?q=${encodeURIComponent(search.trim())}`)
        .then((result) => {
          if (!cancelled) setStudents(result.students)
        })
        .catch((err) => {
          if (!cancelled) setError(err.message)
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    }, 300)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [search])

  return (
    <main className="min-h-screen bg-[#F7F5F2] dark:bg-stone-950">
      <PageHero
        icon={Users}
        eyebrow="BSIT COMMUNITY"
        title="BSIT Students"
        description="Meet the BSIT student developers of PUP Calauan and the projects they have built."
      >
        <div className="relative mt-6 max-w-xl">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students by name..."
            className="w-full rounded-xl border border-white/20 bg-white py-3.5 pl-11 pr-4 text-sm text-stone-900 outline-none focus:ring-2 focus:ring-[#F5D76E]"
          />
        </div>
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">{error}</p>
        )}

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-40 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />
            ))}
          </div>
        ) : students.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center dark:border-stone-700 dark:bg-stone-900">
            <Users className="mx-auto text-[#800000] dark:text-[#F5D76E]" size={38} />
            <h2 className="mt-4 text-lg font-bold">No students found</h2>
            <p className="mt-2 text-sm text-stone-500">Try a different name.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {students.map((student) => (
              <Link
                key={student.id}
                to={`/students/${student.id}`}
                className="tech-card rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900"
              >
                <div className="flex items-center gap-4">
                  <StudentAvatar name={student.full_name} src={student.avatar_url} size="h-14 w-14" text="text-lg" />
                  <div className="min-w-0">
                    <h3 className="truncate font-bold">{student.full_name}</h3>
                    <p className="text-xs text-stone-500">{yearSection(student) || 'BSIT Student'}</p>
                  </div>
                </div>

                {student.bio && (
                  <p className="mt-4 line-clamp-2 text-sm leading-6 text-stone-500">{student.bio}</p>
                )}

                {(student.skills || []).length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {student.skills.slice(0, 4).map((skill) => (
                      <span key={skill} className="rounded-full bg-[#800000]/10 px-2.5 py-1 text-xs font-semibold text-[#800000] dark:bg-accent-400/10 dark:text-accent-300">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                <p className="mt-4 text-xs font-bold text-[#800000] dark:text-[#F5D76E]">
                  {student.project_count} project{student.project_count === 1 ? '' : 's'}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}