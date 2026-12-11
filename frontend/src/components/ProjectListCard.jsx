import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { yearSection } from '../api'
import { projectTypeLabel } from '../data/projectLabels'
import ProjectActions from './ProjectActions'

// One project card (used by Projects and Saved).
// "p" is a project after normalize() in the page.
export default function ProjectListCard({ p }) {
  const level = yearSection({ year_level: p.yearLevel, section: p.section })

  return (
    <Link
      to={`/projects/${p.id}`}
      className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-[#800000] hover:shadow-lg dark:border-stone-800 dark:bg-stone-900"
    >
      {p.cover && (
        <img
          src={p.cover}
          alt={p.title}
          loading="lazy"
          className="aspect-video w-full object-cover"
        />
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          {p.category && (
            <p className="text-xs font-bold uppercase tracking-widest text-[#800000] dark:text-[#F5D76E]">
              {p.category}
            </p>
          )}
          {p.projectType && (
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-200">
              {projectTypeLabel(p.projectType)}
            </span>
          )}
        </div>

        <h2 className="mt-1 text-lg font-extrabold">{p.title}</h2>

        {p.student && (
          <p className="mt-1 text-sm opacity-70">
            by {p.student}
            {p.authorRole && p.authorRole !== 'student' ? ' · Faculty' : ''}
            {level && p.authorRole === 'student' ? ` · ${level}` : ''}
          </p>
        )}

        {p.team.names.length > 0 && (
          <div className="mt-3">
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Collaborators: {p.team.names.join(', ')}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {p.team.roles.map((role) => (
                <span
                  key={role}
                  className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-200"
                >
                  {role === 'student' ? 'Students' : 'Teachers / Professors'}
                </span>
              ))}
            </div>
          </div>
        )}

        <p className="mt-3 line-clamp-3 text-sm opacity-80">{p.description}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {p.tech.map((t) => (
            <span
              key={t}
              className="rounded-full bg-[#800000]/10 px-3 py-1 text-xs font-semibold text-[#800000] dark:bg-[#F5D76E]/15 dark:text-[#F5D76E]"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center gap-4 border-t border-stone-200 pt-4 dark:border-stone-800">
          {/* How many users opened this project */}
          <span
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 dark:text-stone-400"
            title="Number of users who viewed this project"
          >
            <Eye size={18} /> {p.views ?? 0}
          </span>

          <ProjectActions
            className="flex-1"
            projectId={p.id}
            liked={p.liked}
            likeCount={p.likeCount}
            saved={p.saved}
          />
        </div>
      </div>
    </Link>
  )
}