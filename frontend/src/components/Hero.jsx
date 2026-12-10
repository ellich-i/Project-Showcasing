import { Link } from 'react-router-dom'
import { ArrowRight, Terminal, FolderOpen, Users, Layers } from 'lucide-react'

export default function Hero() {
  return (
    <section className="tech-hero relative overflow-hidden text-white">
      <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full border-[40px] border-white/5" />
      <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full border-[50px] border-[#D4AF37]/10" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
        <div>
          <span className="tech-tag inline-flex items-center gap-2 !px-4 !py-2 !text-xs font-bold tracking-widest">
            <Terminal size={14} />
            BSIT · PUP CALAUAN
          </span>

          <h1 className="tech-heading mt-7 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Build. Deploy.
            <span className="block text-[#F5D76E]">Showcase.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-white/80 sm:text-lg">
            The official project showcase of Bachelor of Science in Information
            Technology students at PUP Calauan. Explore web apps, mobile apps,
            IoT systems, and capstone projects built by BSIT students.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-6 py-3 font-bold text-[#4A0000] transition hover:bg-[#E8C95A]"
            >
              Explore BSIT Projects <ArrowRight size={18} />
            </Link>

            <Link
              to="/register"
              className="rounded-lg border border-white/50 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Join as BSIT Student
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Code window */}
          <div className="col-span-3 overflow-hidden rounded-2xl border border-white/15 bg-[#1a1517]/80 backdrop-blur-sm">
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
              <span className="h-3 w-3 rounded-full bg-red-400" />
              <span className="h-3 w-3 rounded-full bg-yellow-400" />
              <span className="h-3 w-3 rounded-full bg-green-400" />
              <span className="ml-2 font-[var(--font-code)] text-xs text-white/50">
                bsit-showcase.js
              </span>
            </div>
            <pre className="overflow-x-auto p-5 font-[var(--font-code)] text-xs leading-6 sm:text-sm">
              <code>
                <span className="text-accent-400">const</span> project = {'{'}
                {'\n'}  stack: [<span className="text-[#F5D76E]">'React'</span>, <span className="text-[#F5D76E]">'Node'</span>, <span className="text-[#F5D76E]">'PostgreSQL'</span>],
                {'\n'}  course: <span className="text-[#F5D76E]">'BSIT'</span>,
                {'\n'}  status: <span className="text-[#F5D76E]">'deployed'</span>
                {'\n'}{'}'}
              </code>
            </pre>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
            <FolderOpen size={26} className="text-accent-400" />
            <p className="mt-3 text-lg font-extrabold">Projects</p>
            <p className="mt-1 text-xs text-white/70">BSIT works</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
            <Users size={26} className="text-accent-400" />
            <p className="mt-3 text-lg font-extrabold">Students</p>
            <p className="mt-1 text-xs text-white/70">BSIT developers</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
            <Layers size={26} className="text-accent-400" />
            <p className="mt-3 text-lg font-extrabold">Tech Stack</p>
            <p className="mt-1 text-xs text-white/70">Tools used</p>
          </div>
        </div>
      </div>
    </section>
  )
}