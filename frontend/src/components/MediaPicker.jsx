import { useMemo } from 'react'
import { Upload, Trash2, Plus } from 'lucide-react'

const box =
  'mt-2 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 outline-none focus:border-[#800000] dark:border-white/20'

function Thumb({ file }) {
  const url = useMemo(
    () => (file.type.startsWith('image/') ? URL.createObjectURL(file) : ''),
    [file]
  )

  if (url) {
    return <img src={url} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" />
  }

  return (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-[#800000]/10 text-xs font-bold text-[#800000] dark:text-[#F5D76E]">
      {file.type.startsWith('video/') ? 'VIDEO' : 'FILE'}
    </div>
  )
}

export default function MediaPicker({ items, setItems, links, setLinks }) {
  function addFiles(e) {
    const picked = Array.from(e.target.files || []).map((file) => ({ file, caption: '' }))
    setItems([...items, ...picked].slice(0, 10))
    e.target.value = ''
  }

  function setCaption(index, caption) {
    setItems(items.map((item, n) => (n === index ? { ...item, caption } : item)))
  }

  function setLink(index, key, value) {
    setLinks(links.map((link, n) => (n === index ? { ...link, [key]: value } : link)))
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-[#800000]/20 p-4 dark:border-white/15">
        <h3 className="font-bold">Photos, videos and documents</h3>
        <p className="mt-1 text-xs text-stone-500">
          Up to 10 files. Images, MP4/WebM videos, PDF, Word, PowerPoint or ZIP (100 MB each).
        </p>

        <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#800000]/30 bg-[#800000]/5 p-5 text-sm font-semibold hover:bg-[#800000]/10 dark:border-[#F5D76E]/30">
          <Upload size={18} /> Add files
          <input type="file" multiple onChange={addFiles} className="sr-only" />
        </label>

        {items.map((item, i) => (
          <div key={i} className="mt-4 flex gap-3 rounded-xl bg-stone-50 p-3 dark:bg-white/5">
            <Thumb file={item.file} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold">{item.file.name}</p>
                <button
                  type="button"
                  onClick={() => setItems(items.filter((_, n) => n !== i))}
                  className="text-red-600"
                  aria-label="Remove file"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <textarea
                rows={3}
                value={item.caption}
                onChange={(e) => setCaption(i, e.target.value)}
                placeholder="Write a caption for this file (as long as you like)"
                className={box}
              />
            </div>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-[#800000]/20 p-4 dark:border-white/15">
        <h3 className="font-bold">Extra links (YouTube, Google Drive, Figma...)</h3>

        {links.map((link, i) => (
          <div key={i} className="mt-3 rounded-xl bg-stone-50 p-3 dark:bg-white/5">
            <input
              type="url"
              value={link.url}
              onChange={(e) => setLink(i, 'url', e.target.value)}
              placeholder="https://"
              className={box}
            />
            <textarea
              rows={2}
              value={link.caption}
              onChange={(e) => setLink(i, 'caption', e.target.value)}
              placeholder="Caption for this link"
              className={box}
            />
            <button
              type="button"
              onClick={() => setLinks(links.filter((_, n) => n !== i))}
              className="mt-2 text-sm text-red-600"
            >
              Remove link
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => setLinks([...links, { url: '', caption: '' }])}
          className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#800000] dark:text-[#F5D76E]"
        >
          <Plus size={16} /> Add a link
        </button>
      </section>
    </div>
  )
}