const KpiCard = ({ title, value, trend }: { title: string; value: string; trend: string }) => {
  return (
    <div className="glass-card rounded-2xl p-6">
      <p className="text-sm font-medium uppercase tracking-[0.16em] text-slate-500">{title}</p>
      <p className="mt-4 text-3xl font-semibold text-slate-900">{value}</p>
      <p className="mt-2 text-sm text-emerald-600">{trend}</p>
    </div>
  )
}

export default KpiCard
