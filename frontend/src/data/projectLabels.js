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

export const TECHNOLOGY_SUGGESTIONS = [
  'React',
  'React Native',
  'Vue.js',
  'Angular',
  'JavaScript',
  'TypeScript',
  'HTML',
  'CSS',
  'Tailwind CSS',
  'Node.js',
  'Express.js',
  'PHP',
  'Laravel',
  'Python',
  'Django',
  'Flask',
  'Java',
  'Spring Boot',
  'C#',
  '.NET',
  'Kotlin',
  'Flutter',
  'Dart',
  'Swift',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Firebase',
  'Supabase',
  'Git',
  'Docker',
  'Arduino',
  'Raspberry Pi',
]

// Turn a saved value (like "lab_exercise") into a friendly label
export function projectTypeLabel(value) {
  return PROJECT_TYPES.find((t) => t.value === value)?.label || ''
}

export function projectTeam(members = []) {
  const roles = new Set()
  const names = members.map((member) => {
    const match = String(member).match(/^(.*?)\s+\((Student|Teacher)\)$/i)
    if (!match) return String(member)

    roles.add(match[2].toLowerCase())
    return match[1]
  })

  return { names, roles: [...roles] }
}