import { useState } from 'react'
import { fileUrl } from '../api'

export default function StudentAvatar({ name, src, size = 'h-10 w-10', text = 'text-sm' }) {
  const [failed, setFailed] = useState(false)
  const url = src && !failed ? fileUrl(src) : null

  return (
    <span
      className={`grid ${size} ${text} shrink-0 place-items-center overflow-hidden rounded-full border-2 border-[#D4AF37] bg-[#800000] font-bold text-white`}
    >
      {url ? (
        <img
          src={url}
          alt={name || 'Student'}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        (name || 'U').charAt(0).toUpperCase()
      )}
    </span>
  )
}