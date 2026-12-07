export const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Turns '/uploads/projects/abc.jpg' into a full link to the backend.
export function fileUrl(path) {
  if (!path) return null
  return /^https?:\/\//i.test(path) ? path : `${API_BASE}${path}`
}

export async function apiGet(path) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
  })

  let data = null
  try {
    data = await response.json()
  } catch {
    // no JSON body
  }

  if (!response.ok) {
    throw new Error(data?.message || 'Something went wrong. Please try again.')
  }

  return data
}

const ORDINALS = ['', '1st', '2nd', '3rd', '4th']

export function yearSection(student) {
  const parts = []
  if (student?.year_level) parts.push(`${ORDINALS[student.year_level] || student.year_level} Year`)
  if (student?.section) parts.push(student.section)
  return parts.join(' · ')
}