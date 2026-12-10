import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import StudentAvatar from '../components/StudentAvatar'
import BsitProjectCard from '../components/BsitProjectCard'
import { apiGet, yearSection } from '../api'

export default function StudentProfile() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    apiGet(`/api/users/students/${id}`)
      .then((result) => {
        if (!cancelled) setData(result)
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

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F5F2] px-6 py-10 dark:bg-stone-950">
        <div className="mx-auto h-64 max-w-5xl animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />
      </main>
    )
  }

  if (error || !data) {
    return (
      <main className="min-h-screen bg-[#F7F5F2] px-6 py-16 text-center dark:bg-stone-950">
        <h1 className="text-2xl font-black">Student not found</h1>
        <p className="mt-2 text-stone-500">{error}</p>
        <Link to="/students" className="mt-6 inline-block font-bold text-[#800000] dark:text-[#F5D76E]">
          Back to students
        </Link>
      </main>
    )
  }

  const { student, projects } = data
  const skills = student.skills || []

  return (
    <main className="min-h-screen bg-[#F7F5F2] pb-16 dark:bg-stone-950">
      <section className="tech-hero px-6 py-10 text-white">
        <div className="mx-auto max-w-5xl">
          <Link to="/students" className="inline-flex items-center gap-2 text-sm font-semibold text-[#F5D76E]">
            <ArrowLeft size={16} /> All students
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-5">
            <StudentAvatar name={student.full_name} src={student.avatar_url} size="h-24 w-24" text="text-3xl" />
            <div>
              <h1 className="text-3xl font-black">{student.full_name}</h1>
              <p className="mt-1 text-sm text-white/75">
                BSIT{yearSection(student) ? ` · ${yearSection(student)}` : ''} · PUP Calauan
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-8 max-w-5xl space-y-8 px-4 sm:px-6">
        {(student.bio || skills.length > 0) && (
          <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
            {student.bio && (
              <>
                <h2 className="text-lg font-extrabold">About</h2>
                <p className="mt-3 whitespace-pre-line leading-7 text-stone-600 dark:text-stone-300">{student.bio}</p>
              </>
            )}
            {skills.length > 0 && (
              <>
                <h2 className={`${student.bio ? 'mt-6 ' : ''}text-lg font-extrabold`}>Skills</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span key={skill} className="rounded-full bg-[#800000]/10 px-3 py-1 text-xs font-semibold text-[#800000] dark:bg-accent-400/10 dark:text-accent-300">
                      {skill}
                    </span>
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        <section>
          <h2 className="text-lg font-extrabold">
            Projects ({projects.length})
          </h2>

          {projects.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500 dark:border-stone-700 dark:bg-stone-900">
              No published projects yet.
            </p>
          ) : (
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              {projects.map((project) => (
                <BsitProjectCard
                  key={project.id}
                  project={{ ...project, student_name: student.full_name }}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}