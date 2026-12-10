import { useEffect, useState } from 'react'
import { apiGet } from '../api'
import SuggestionInput from './SuggestionInput'

export default function CollaboratorInput({ value, onChange, className }) {
  const [options, setOptions] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    apiGet('/api/users/collaborators')
      .then(({ users }) => {
        if (!active) return

        setOptions(users.map((user) => {
          const roleLabel = user.role === 'teacher' ? 'Teacher' : 'Student'
          return {
            value: `${user.full_name} (${roleLabel})`,
            label: user.full_name,
            group: `${roleLabel}s`,
          }
        }))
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

  return (
    <>
      <SuggestionInput
        value={value}
        onChange={onChange}
        options={options}
        placeholder="Search registered students or teachers"
        className={className}
      />
      {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
      {loading && (
        <p className="mt-2 text-xs font-normal text-stone-500">
          Loading registered students and teachers...
        </p>
      )}
      {!loading && !error && options.length === 0 && (
        <p className="mt-2 text-xs font-normal text-stone-500">
          No active student or teacher accounts are available.
        </p>
      )}
    </>
  )
}
