const StatCard = ({ title, value, note, accent }: { title: string; value: string; note: string; accent: string }) => {
  return (
    <div className="glass-card glass-card-hover rounded-2xl p-6 h-full flex flex-col justify-between">
      <div>
        <div className={`inline-flex rounded-full bg-gradient-to-r px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm ${accent}`}>
          {title}
        </div>
        <p className="mt-6 text-3xl font-black tracking-tight text-slate-900 dark:text-white leading-none">{value}</p>
      </div>
      <p className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">{note}</p>
    </div>
  )
}

export default StatCard
