import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { apiGet } from '../api'

// Pick collaborators from registered accounts.
// "value" is a list of people like { id, full_name, role }.
export default function ContributorPicker({ value = [], onChange, className }) {
  const [people, setPeople] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let active = true

    apiGet('/api/users/collaborators')
      .then(({ users }) => {
        if (active) setPeople(users || [])
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const chosenIds = new Set(value.map((person) => person.id))
  const q = query.trim().toLowerCase()

  const matches = people
    .filter((person) => !chosenIds.has(person.id))
    .filter((person) => !q || person.full_name.toLowerCase().includes(q))
    .slice(0, 8)

  const roleLabel = (role) => (role === 'teacher' ? 'Teacher' : 'Student')

  function add(person) {
    onChange([...value, person])
    setQuery('')
  }

  function remove(id) {
    onChange(value.filter((person) => person.id !== id))
  }

  return (
    <div>
      {value.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {value.map((person) => (
            <li
              key={person.id}
              className="flex items-center gap-1.5 rounded-full bg-[#800000]/10 px-3 py-1 text-xs font-semibold text-[#800000] dark:bg-[#F5D76E]/15 dark:text-[#F5D76E]"
            >
              {person.full_name} · {roleLabel(person.role)}
              <button
                type="button"
                onClick={() => remove(person.id)}
                aria-label={`Remove ${person.full_name}`}
              >
                <X size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="relative">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          placeholder="Search registered students or teachers"
          autoComplete="off"
          className={className}
        />

        {open && matches.length > 0 && (
          <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-stone-200 bg-white text-stone-900 shadow-lg dark:border-stone-700 dark:bg-stone-900 dark:text-white">
            {matches.map((person) => (
              <li key={person.id}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => add(person)}
                  className="flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  <span>{person.full_name}</span>
                  <span className="text-xs text-stone-500">{roleLabel(person.role)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
      {loading && (
        <p className="mt-2 text-xs font-normal text-stone-500">
          Loading registered students and teachers...
        </p>
      )}
    </div>
  )
}