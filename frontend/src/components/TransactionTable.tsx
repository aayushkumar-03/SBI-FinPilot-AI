const getStatusBadgeClass = (status: string) => {
  const lower = status.toLowerCase()
  if (lower.includes('confirm') || lower.includes('success')) {
    return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-100/60 dark:border-emerald-900/30'
  }
  if (lower.includes('sched') || lower.includes('pend')) {
    return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-100/60 dark:border-amber-900/30'
  }
  return 'bg-slate-50 text-slate-600 dark:bg-slate-800/30 dark:text-slate-400 border border-slate-100 dark:border-slate-800/30'
}

const TransactionTable = ({ entries }: { entries: { id: string; merchant: string; category: string; amount: string; date: string; status: string }[] }) => {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-transparent">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50/50 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 border-b border-slate-200/40 dark:border-slate-800/40">
          <tr>
            <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider">Merchant</th>
            <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider">Category</th>
            <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider">Date</th>
            <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider">Amount</th>
            <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100/60 dark:divide-slate-800/60 bg-transparent">
          {entries.map((entry) => (
            <tr key={entry.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-900/20 transition-colors">
              <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{entry.merchant}</td>
              <td className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400">{entry.category}</td>
              <td className="px-6 py-4 text-xs font-medium text-slate-400 dark:text-slate-500">{entry.date}</td>
              <td className="px-6 py-4 font-extrabold text-slate-900 dark:text-white">{entry.amount}</td>
              <td className="px-6 py-4">
                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getStatusBadgeClass(entry.status)}`}>
                  {entry.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default TransactionTable
