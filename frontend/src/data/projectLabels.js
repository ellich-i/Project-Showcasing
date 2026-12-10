// Shared lists. The values must match backend/src/routes/projects.js

export const CATEGORIES = [
  'Web Development',
  'Mobile Application',
  'Desktop Application',
  'Information Systems',
  'Game Development',
  'AI / Machine Learning',
  'Networking',
  'Cybersecurity',
  'IoT / Embedded',
  'UI/UX & Design',
  'Other BSIT Projects',
]

export const PROJECT_TYPES = [
  { value: 'capstone', label: 'Capstone / Thesis' },
  { value: 'course_project', label: 'Course Project' },
  { value: 'assignment', label: 'Assignment / Activity' },
  { value: 'lab_exercise', label: 'Lab Exercise / Mini Project' },
  { value: 'personal', label: 'Personal Project' },
  { value: 'competition', label: 'Competition / Hackathon' },
  { value: 'teaching_material', label: 'Teaching Material' },
]

// Turn a saved value (like "lab_exercise") into a friendly label
export function projectTypeLabel(value) {
  return PROJECT_TYPES.find((t) => t.value === value)?.label || ''
}