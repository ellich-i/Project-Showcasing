
import { Link } from 'react-router-dom'
import { ArrowRight, GraduationCap, Code2, FolderOpen } from 'lucide-react'

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#800000] text-white">
      <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full border-[40px] border-white/5" />
      <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full border-[50px] border-[#D4AF37]/10" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-white/10 px-4 py-2 text-xs font-bold tracking-widest text-[#F5D76E]">
            <GraduationCap size={16} />
            PUP CALAUAN CAMPUS
          </span>

          <h1 className="mt-7 text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
            Discover. Create.
            <span className="block text-[#F5D76E]">Showcase.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-white/80 sm:text-lg">
            A student project showcase platform highlighting creativity,
            innovation, and technology projects from the PUP Calauan
            academic community.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-6 py-3 font-bold text-[#4A0000] transition hover:bg-[#E8C95A]"
            >
              Explore Projects <ArrowRight size={18} />
            </Link>

            <Link
              to="/register"
              className="rounded-lg border border-white/50 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Join the Community
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 rounded-2xl border border-white/15 bg-white/10 p-7 backdrop-blur-sm">
            <Code2 size={38} className="text-[#F5D76E]" />
            <h2 className="mt-5 text-2xl font-bold">Ideas into Innovation</h2>
            <p className="mt-2 text-sm leading-6 text-white/70">
              A space to present student work, technical skills, and
              creative solutions.
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-6">
            <FolderOpen size={30} className="text-[#F5D76E]" />
            <p className="mt-4 text-2xl font-extrabold">Projects</p>
            <p className="mt-1 text-xs text-white/70">Student creations</p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-6">
            <GraduationCap size={30} className="text-[#F5D76E]" />
            <p className="mt-4 text-2xl font-extrabold">Students</p>
            <p className="mt-1 text-xs text-white/70">Student community</p>
          </div>
        </div>
      </div>
    </section>
  )
}
