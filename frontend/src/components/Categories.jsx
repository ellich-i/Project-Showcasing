import { Link } from 'react-router-dom'
import {
  Globe, Smartphone, Monitor, Gamepad2, BrainCircuit, Network,
  ShieldCheck, Cpu, Database, GraduationCap, Boxes,
} from 'lucide-react'

// Sample counts lang. Totoong bilang galing sa database mamaya.
const categories = [
  { name: 'Web Development', icon: Globe, count: 24 },
  { name: 'Mobile Application', icon: Smartphone, count: 18 },
  { name: 'Desktop Application', icon: Monitor, count: 9 },
  { name: 'Information Systems', icon: Database, count: 14 },
  { name: 'Game Development', icon: Gamepad2, count: 11 },
  { name: 'AI / Machine Learning', icon: BrainCircuit, count: 12 },
  { name: 'Networking', icon: Network, count: 6 },
  { name: 'Cybersecurity', icon: ShieldCheck, count: 8 },
  { name: 'IoT / Embedded', icon: Cpu, count: 12 },
  { name: 'Capstone / Thesis', icon: GraduationCap, count: 10 },
  { name: 'Other BSIT Projects', icon: Boxes, count: 4 },
]

export default function Categories() {
  return (
    <section className="border-y border-stone-200 bg-white py-16 dark:border-stone-800 dark:bg-stone-900/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="tech-heading text-2xl font-bold text-stone-900 dark:text-white">
          Browse BSIT Projects by Category
        </h2>
        <p className="mt-1 text-stone-600 dark:text-stone-400">
          Find projects by the kind of system, app, or technology they use.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map(({ name, icon: Icon, count }) => (
            <Link
              key={name}
              to={`/projects?category=${encodeURIComponent(name)}`}
              className="tech-card flex items-center gap-3 rounded-xl border border-stone-200 p-4 dark:border-stone-800"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-stone-800 dark:text-accent-400">
                <Icon size={20} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-stone-900 dark:text-white">
                  {name}
                </span>
                <span className="text-xs text-stone-500 dark:text-stone-400">
                  {count} projects
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}