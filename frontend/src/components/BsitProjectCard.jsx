import { Link } from 'react-router-dom'
import { Eye, FolderOpen } from 'lucide-react'
import { fileUrl } from '../api'

export default function BsitProjectCard({ project }) {
  const cover = fileUrl(project.cover_image)
  const tech = project.technologies || []

  return (
    <Link
      to={`/projects/${project.id}`}
      className="tech-card group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900"
    >
      <div className="relative aspect-[16/9] bg-gradient-to-br from-[#800000] to-[#3a0a1a]">
        {cover ? (
          <img
            src={cover}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-[#F5D76E]/70">
            <FolderOpen size={40} />
          </div>
        )}
        {project.category && (
          <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            {project.category}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-bold leading-snug text-stone-900 group-hover:text-[#800000] dark:text-white dark:group-hover:text-[#F5D76E]">
          {project.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-500">
          {project.description}
        </p>

        {tech.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {tech.slice(0, 4).map((item) => (
              <span
                key={item}
                className="rounded-full bg-[#800000]/10 px-2.5 py-1 text-xs font-semibold text-[#800000] dark:bg-accent-400/10 dark:text-accent-300"
              >
                {item}
              </span>
            ))}
            {tech.length > 4 && (
              <span className="px-1 py-1 text-xs text-stone-500">+{tech.length - 4}</span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-5 text-xs text-stone-500">
          <span className="truncate">{project.student_name || 'BSIT Student'}</span>
          <span className="flex shrink-0 items-center gap-1">
            <Eye size={14} /> {project.views ?? 0}
          </span>
        </div>
      </div>
    </Link>
  )
}