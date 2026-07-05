const getBadgeClass = (badge: string) => {
  const b = badge.toLowerCase()
  if (b.includes('high') || b.includes('critical')) {
    return 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border border-rose-100/50 dark:border-rose-900/30'
  }
  if (b.includes('med')) {
    return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-100/50 dark:border-amber-900/30'
  }
  return 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border border-blue-100/50 dark:border-blue-900/30'
}

const NotificationTimeline = ({ items }: { items: { title: string; badge: string; time: string; detail: string }[] }) => {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.title} className="rounded-2xl border border-slate-200/50 dark:border-slate-800/40 bg-slate-50/40 dark:bg-slate-900/20 p-5 transition duration-300 hover:bg-slate-50/60 dark:hover:bg-slate-900/30">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="font-bold text-sm text-slate-900 dark:text-white leading-snug">{item.title}</p>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400 leading-relaxed">{item.detail}</p>
            </div>
            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${getBadgeClass(item.badge)}`}>
              {item.badge}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{item.time}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

export default NotificationTimeline
