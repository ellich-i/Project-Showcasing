
import { Link } from 'react-router-dom'
import { FolderOpen, Users, Code2, Info, ArrowRight } from 'lucide-react'

function PageHeading({ icon: Icon, eyebrow, title, description }) {
  return (
    <section className="bg-[#800000] px-6 py-14 text-white">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-bold tracking-widest text-[#F5D76E]">
          {eyebrow}
        </p>
        <div className="mt-3 flex items-center gap-3">
          <Icon size={30} className="text-[#F5D76E]" />
          <h1 className="text-3xl font-black sm:text-4xl">{title}</h1>
        </div>
        <p className="mt-4 max-w-2xl leading-7 text-white/75">
          {description}
        </p>
      </div>
    </section>
  )
}

function EmptyState({ title, description }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center dark:border-stone-700 dark:bg-stone-900">
      <FolderOpen className="mx-auto text-[#800000] dark:text-[#F5D76E]" size={38} />
      <h2 className="mt-4 text-lg font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-500">
        {description}
      </p>
    </div>
  )
}

export function ProjectsPage() {
  return (
    <main className="min-h-screen bg-[#F7F5F2] dark:bg-stone-950">
      <PageHeading
        icon={FolderOpen}
        eyebrow="STUDENT WORK"
        title="Explore Projects"
        description="Discover creative works, academic outputs, and technology projects from the student community."
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <EmptyState
          title="Project Gallery"
          description="Projects will appear here once they have been submitted and approved for publication."
        />
      </div>
    </main>
  )
}

export function StudentsPage() {
  return (
    <main className="min-h-screen bg-[#F7F5F2] dark:bg-stone-950">
      <PageHeading
        icon={Users}
        eyebrow="ACADEMIC COMMUNITY"
        title="Student Community"
        description="A space recognizing student creativity, collaboration, and achievements."
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <EmptyState
          title="Student Directory"
          description="Student profiles will be displayed here when the directory feature is implemented."
        />
      </div>
    </main>
  )
}

export function TechnologiesPage() {
  const technologies = [
    { name: 'Frontend Development', detail: 'User interfaces and web experiences' },
    { name: 'Backend Development', detail: 'Server-side applications and APIs' },
    { name: 'Database Systems', detail: 'Data storage and management' },
    { name: 'UI/UX Design', detail: 'User-centered design and prototyping' },
    { name: 'Mobile Development', detail: 'Applications for mobile devices' },
    { name: 'Emerging Technologies', detail: 'New tools and technology concepts' },
  ]

  return (
    <main className="min-h-screen bg-[#F7F5F2] dark:bg-stone-950">
      <PageHeading
        icon={Code2}
        eyebrow="TOOLS AND SKILLS"
        title="Technologies"
        description="Explore technology areas that can be represented in student projects."
      />
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {technologies.map((item) => (
          <div key={item.name} className="rounded-xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
            <Code2 className="text-[#800000] dark:text-[#F5D76E]" size={26} />
            <h2 className="mt-4 font-bold">{item.name}</h2>
            <p className="mt-2 text-sm text-stone-500">{item.detail}</p>
          </div>
        ))}
      </div>
    </main>
  )
}

export function AboutPage() {
  return (
    <main className="min-h-screen bg-[#F7F5F2] dark:bg-stone-950">
      <PageHeading
        icon={Info}
        eyebrow="ABOUT THE PLATFORM"
        title="PUP Calauan Project Showcase"
        description="A digital platform concept for presenting student projects and highlighting academic creativity."
      />

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-2 sm:px-6">
        <section className="rounded-2xl border border-stone-200 bg-white p-7 dark:border-stone-800 dark:bg-stone-900">
          <h2 className="text-xl font-extrabold">Our Purpose</h2>
          <p className="mt-4 leading-7 text-stone-600 dark:text-stone-300">
            The platform is designed to organize and showcase student
            projects in one accessible space. It provides a starting point
            for presenting academic work, ideas, and technical skills.
          </p>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-7 dark:border-stone-800 dark:bg-stone-900">
          <h2 className="text-xl font-extrabold">Official Campus Information</h2>
          <p className="mt-4 leading-7 text-stone-600 dark:text-stone-300">
            Visit the official PUP Calauan Campus website for verified
            university announcements and campus information.
          </p>
          <a
            href="https://www.pup.edu.ph/calauan/"
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 font-bold text-[#800000] dark:text-[#F5D76E]"
          >
            PUP Calauan Website <ArrowRight size={16} />
          </a>
        </section>
      </div>
    </main>
  )
}
