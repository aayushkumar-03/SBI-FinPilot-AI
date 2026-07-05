const SectionCard = ({ title, children }: { title: string; children: React.ReactNode }) => {
  return (
    <section className="glass-card rounded-2xl p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      </div>
      {children}
    </section>
  )
}

export default SectionCard
