import { useState } from 'react'

const API = 'http://localhost:5000'

const CATEGORIES = [
  'Web Development',
  'Mobile App',
  'Game Development',
  'IoT / Embedded',
  'Database / Systems',
  'Networking / Security',
  'AI / Data',
  'Multimedia / Design',
  'Research / Documentation',
  'Other',
]

const field =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-[#800000] focus:outline-none focus:ring-2 focus:ring-[#800000]/20'

export default function UploadProject() {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: CATEGORIES[0],
    technologies: '',
    project_url: '',
    github_url: '',
  })
  const [cover, setCover] = useState(null)
  const [items, setItems] = useState([])
  const [links, setLinks] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value })

  const addFiles = (e) => {
    const picked = Array.from(e.target.files).map((file) => ({ file, caption: '' }))
    setItems([...items, ...picked].slice(0, 10))
    e.target.value = ''
  }

  const setCaption = (i, caption) =>
    setItems(items.map((item, n) => (n === i ? { ...item, caption } : item)))

  const setLink = (i, key, value) =>
    setLinks(links.map((link, n) => (n === i ? { ...link, [key]: value } : link)))

  async function submit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)

    try {
      const body = new FormData()
      Object.entries(form).forEach(([key, value]) => body.append(key, value))
      if (cover) body.append('cover_image', cover)

      const res = await fetch(`${API}/api/projects`, {
        method: 'POST',
        credentials: 'include',
        body,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Could not post the project.')

      if (items.length || links.length) {
        const media = new FormData()
        items.forEach((item) => media.append('files', item.file))
        media.append('captions', JSON.stringify(items.map((item) => item.caption)))
        media.append('links', JSON.stringify(links))

        const mediaRes = await fetch(`${API}/api/projects/${data.project.id}/media`, {
          method: 'POST',
          credentials: 'include',
          body: media,
        })
        const mediaData = await mediaRes.json()
        if (!mediaRes.ok) throw new Error(mediaData.message || 'Files could not be uploaded.')
      }

      setMessage(data.message)
      setForm({ ...form, title: '', description: '', technologies: '', project_url: '', github_url: '' })
      setCover(null)
      setItems([])
      setLinks([])
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm font-bold uppercase tracking-widest text-[#b8860b]">PUP Calauan BSIT</p>
      <h1 className="mt-1 text-3xl font-bold text-gray-900">Upload your project</h1>
      <p className="mt-2 text-gray-600">
        Share your project, school work, or anything about BSIT. Add photos, videos, documents and links, and write as much as you want.
      </p>

      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-green-800">{message}</p>}
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-800">{error}</p>}

      <form onSubmit={submit} className="mt-6 space-y-5">
        <div>
          <label className="mb-1 block font-semibold">Project title</label>
          <input className={field} value={form.title} onChange={set('title')} maxLength={200} required />
        </div>

        <div>
          <label className="mb-1 block font-semibold">Description (no word limit)</label>
          <textarea className={field} rows={8} value={form.description} onChange={set('description')} required />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold">Category</label>
            <select className={field} value={form.category} onChange={set('category')}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold">Technologies (separate with commas)</label>
            <input className={field} placeholder="React, Node.js, PostgreSQL" value={form.technologies} onChange={set('technologies')} />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Live project link (optional)</label>
            <input className={field} placeholder="https://" value={form.project_url} onChange={set('project_url')} />
          </div>
          <div>
            <label className="mb-1 block font-semibold">GitHub link (optional)</label>
            <input className={field} placeholder="https://github.com/..." value={form.github_url} onChange={set('github_url')} />
          </div>
        </div>

        <div>
          <label className="mb-1 block font-semibold">Cover photo (JPG, PNG or WebP, up to 5 MB)</label>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setCover(e.target.files[0] || null)} />
        </div>

        <section className="rounded-xl border border-gray-200 p-4">
          <h2 className="font-bold">Photos, videos and documents</h2>
          <p className="text-sm text-gray-500">Up to 10 files. Images, MP4/WebM videos, PDF, Word, PowerPoint or ZIP.</p>
          <input className="mt-3" type="file" multiple onChange={addFiles} />

          {items.map((item, i) => (
            <div key={i} className="mt-4 rounded-lg bg-gray-50 p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-sm font-semibold">{item.file.name}</p>
                <button type="button" className="text-sm text-red-700" onClick={() => setItems(items.filter((_, n) => n !== i))}>
                  Remove
                </button>
              </div>
              <textarea
                className={`${field} mt-2`}
                rows={3}
                placeholder="Write a caption for this file (as long as you like)"
                value={item.caption}
                onChange={(e) => setCaption(i, e.target.value)}
              />
            </div>
          ))}
        </section>

        <section className="rounded-xl border border-gray-200 p-4">
          <h2 className="font-bold">Extra links (YouTube, Drive, Figma...)</h2>
          {links.map((link, i) => (
            <div key={i} className="mt-3 rounded-lg bg-gray-50 p-3">
              <input className={field} placeholder="https://" value={link.url} onChange={(e) => setLink(i, 'url', e.target.value)} />
              <textarea className={`${field} mt-2`} rows={2} placeholder="Caption for this link" value={link.caption} onChange={(e) => setLink(i, 'caption', e.target.value)} />
              <button type="button" className="mt-1 text-sm text-red-700" onClick={() => setLinks(links.filter((_, n) => n !== i))}>
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="mt-3 text-sm font-semibold text-[#800000]" onClick={() => setLinks([...links, { url: '', caption: '' }])}>
            + Add a link
          </button>
        </section>

        <button type="submit" disabled={busy} className="w-full rounded-lg bg-[#800000] px-4 py-3 font-bold text-white hover:bg-[#6a0000] disabled:opacity-60">
          {busy ? 'Posting...' : 'Post project'}
        </button>
      </form>
    </main>
  )
}