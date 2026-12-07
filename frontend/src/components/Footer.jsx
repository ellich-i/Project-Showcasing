import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t-4 border-[#D4AF37] bg-[#500000] text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 md:grid-cols-2">
        <div>
          <h2 className="text-lg font-extrabold">PUP CALAUAN CAMPUS</h2>
          <p className="mt-2 text-sm text-white/70">
            BSIT Project Showcase
          </p>
          <p className="mt-4 max-w-md text-sm leading-6 text-white/60">
            A platform for presenting projects built by Bachelor of Science
            in Information Technology (BSIT) students of PUP Calauan.
          </p>
        </div>

        <div>
          <h3 className="font-bold text-[#F5D76E]">Quick Links</h3>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3 text-sm text-white/75">
            <Link to="/">Home</Link>
            <Link to="/projects">Projects</Link>
            <Link to="/students">BSIT Students</Link>
            <Link to="/technologies">Tech Stack</Link>
            <Link to="/about">About</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 px-6 py-4 text-center text-xs text-white/60">
        BSIT Project Showcase · PUP Calauan Campus
      </div>
    </footer>
  )
}