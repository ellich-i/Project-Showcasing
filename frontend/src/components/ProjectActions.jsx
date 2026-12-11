import { useRef, useState } from 'react'
import { Heart, Bookmark } from 'lucide-react'
import { apiPost, apiDelete } from '../api'

// Like (heart) and Save (bookmark) buttons for one project.
// tone="light" is for dark backgrounds (like the project detail header).
export default function ProjectActions({
  projectId,
  liked = false,
  likeCount = 0,
  saved = false,
  tone = 'default',
  className = '',
}) {
  const [state, setState] = useState({
    liked: Boolean(liked),
    likeCount: Number(likeCount) || 0,
    saved: Boolean(saved),
  })
  const busy = useRef({ like: false, save: false })

  const idle =
    tone === 'light'
      ? 'text-white/80 hover:text-white'
      : 'text-stone-500 hover:text-[#800000] dark:text-stone-400 dark:hover:text-[#F5D76E]'

  // The card is a link, so stop the click from opening the project.
  async function toggle(event, kind) {
    event.preventDefault()
    event.stopPropagation()

    if (busy.current[kind]) return
    busy.current[kind] = true

    const before = state
    const turnOn = kind === 'like' ? !before.liked : !before.saved

    // Update the screen right away, then confirm with the server.
    setState((s) =>
      kind === 'like'
        ? {
            ...s,
            liked: turnOn,
            likeCount: Math.max(0, s.likeCount + (turnOn ? 1 : -1)),
          }
        : { ...s, saved: turnOn }
    )

    try {
      const path = `/api/projects/${projectId}/${kind}`
      const data = turnOn ? await apiPost(path) : await apiDelete(path)

      if (kind === 'like') {
        setState((s) => ({ ...s, liked: data.liked, likeCount: data.like_count }))
      } else {
        setState((s) => ({ ...s, saved: data.saved }))
      }
    } catch {
      setState(before) // something failed, go back
    } finally {
      busy.current[kind] = false
    }
  }

  return (
    <div className={`flex items-center justify-between gap-3 ${className}`}>
      <button
        type="button"
        onClick={(e) => toggle(e, 'like')}
        aria-pressed={state.liked}
        aria-label={state.liked ? 'Unlike this project' : 'Like this project'}
        className={`inline-flex items-center gap-1.5 text-sm font-semibold transition active:scale-90 ${
          state.liked ? 'text-red-500' : idle
        }`}
      >
        <Heart size={20} fill={state.liked ? 'currentColor' : 'none'} />
        <span>{state.likeCount}</span>
      </button>

      <button
        type="button"
        onClick={(e) => toggle(e, 'save')}
        aria-pressed={state.saved}
        aria-label={state.saved ? 'Remove from saved' : 'Save this project'}
        className={`inline-flex items-center transition active:scale-90 ${
          state.saved ? 'text-[#800000] dark:text-[#F5D76E]' : idle
        } ${state.saved && tone === 'light' ? '!text-[#F5D76E]' : ''}`}
      >
        <Bookmark size={20} fill={state.saved ? 'currentColor' : 'none'} />
      </button>
    </div>
  )
}
