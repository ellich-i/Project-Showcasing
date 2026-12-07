export default function PageHero({ icon: Icon, eyebrow, title, description, children }) {
  return (
    <section className="tech-hero px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-bold tracking-widest text-[#F5D76E]">{eyebrow}</p>
        <div className="mt-3 flex items-center gap-3">
          {Icon && <Icon size={30} className="shrink-0 text-[#F5D76E]" />}
          <h1 className="text-3xl font-black sm:text-4xl">{title}</h1>
        </div>
        {description && (
          <p className="mt-4 max-w-2xl leading-7 text-white/75">{description}</p>
        )}
        {children}
      </div>
    </section>
  )
}