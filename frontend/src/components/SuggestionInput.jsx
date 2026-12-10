import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'

export default function SuggestionInput({
  value,
  onChange,
  options,
  placeholder,
  className,
}) {
  const [open, setOpen] = useState(false)
  const listId = useId()
  const parts = String(value || '').split(',')
  const query = parts[parts.length - 1].trim().toLowerCase()
  const selected = parts.slice(0, -1).map((part) => part.trim().toLowerCase())

  const suggestions = options
    .map((option) => typeof option === 'string'
      ? { value: option, label: option, group: 'Suggestions' }
      : option)
    .filter((option) => (
      !selected.includes(option.value.toLowerCase()) &&
      (!query || `${option.label} ${option.group || ''}`.toLowerCase().includes(query))
    ))

  function choose(option) {
    const values = parts.slice(0, -1).map((part) => part.trim()).filter(Boolean)
    values.push(option.value)
    onChange(`${values.join(', ')}, `)
    setOpen(true)
  }

  const groupedSuggestions = suggestions.reduce((groups, option) => {
    const group = option.group || 'Suggestions'
    if (!groups[group]) groups[group] = []
    groups[group].push(option)
    return groups
  }, {})

  return (
    <div className="relative">
      <div className="relative">
        <input
          value={value}
          onChange={(event) => {
            onChange(event.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setOpen(false)
            if (event.key === 'ArrowDown' && suggestions.length) setOpen(true)
          }}
          placeholder={placeholder}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open && suggestions.length > 0}
          aria-controls={listId}
          className={`${className} pr-10`}
        />
        <button
          type="button"
          aria-label="Show suggestions"
          aria-expanded={open}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setOpen((isOpen) => !isOpen)}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-stone-500 hover:text-[#800000] dark:hover:text-[#F5D76E]"
        >
          <ChevronDown size={18} />
        </button>
      </div>

      {open && suggestions.length > 0 && (
        <div
          id={listId}
          role="listbox"
          className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-stone-200 bg-white py-1 shadow-lg dark:border-stone-700 dark:bg-stone-900"
        >
          {Object.entries(groupedSuggestions).map(([group, entries]) => (
            <div key={group}>
              <p className="px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-stone-500">
                {group}
              </p>
              {entries.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected="false"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                  className="block w-full px-3 py-2 text-left text-sm hover:bg-[#800000]/10 dark:hover:bg-white/10"
                >
                  {option.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
