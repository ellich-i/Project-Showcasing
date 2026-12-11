export const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Turns '/uploads/projects/abc.jpg' into a full link to the backend.
export function fileUrl(path) {
  if (!path) return null
  return /^https?:\/\//i.test(path) ? path : `${API_BASE}${path}`
}

// Reads the server's answer and throws a friendly error if it failed.
async function readResponse(response) {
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

export async function apiGet(path) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
  })
  return readResponse(response)
}

// For simple actions like Like and Save (no form, no files).
export async function apiPost(path, body = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return readResponse(response)
}

// NEW: for deleting things (used by the Delete button).
export async function apiDelete(path) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  return readResponse(response)
}

// For JSON updates like approve / reject.
export async function apiPatch(path, body = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return readResponse(response)
}

// NEW: for sending a form with text and an image (used by Edit).
// method is 'POST' or 'PATCH', and formData is a FormData object.
export async function apiSendForm(path, method, formData) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    body: formData,
  })
  return readResponse(response)
}

const ORDINALS = ['', '1st', '2nd', '3rd', '4th']

export function yearSection(student) {
  const parts = []
  if (student?.year_level) parts.push(`${ORDINALS[student.year_level] || student.year_level} Year`)
  if (student?.section) parts.push(student.section)
  return parts.join(' · ')
}