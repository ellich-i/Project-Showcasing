import { fileUrl } from '../api'
import { projectTeam } from './projectLabels'

// Make the API data easy to use
export function normalizeProject(p) {
  const team = projectTeam(p.team_members || [])

  return {
    id: p.id,
    title: p.title || 'Untitled project',
    description: p.description || '',
    category: p.category || '',
    tech: p.technologies || [],
    cover: fileUrl(p.cover_image),
    student: p.student_name || 'Former member',
    projectType: p.project_type || '',
    authorRole: p.author_role || '',
    yearLevel: p.year_level,
    section: p.section,
    liked: p.liked_by_me,
    likeCount: p.like_count,
    views: p.views ?? 0,
    saved: p.saved_by_me,
    team,
  }
}