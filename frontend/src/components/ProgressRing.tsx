const ProgressRing = ({ value, label }: { value: number; label: string }) => {
  const circumference = 2 * Math.PI * 54
  const offset = circumference - (value / 100) * circumference
  return (
    <div className="flex flex-col items-center gap-4 glass-card rounded-2xl p-6">
      <div className="relative">
        <svg width="140" height="140" viewBox="0 0 140 140">
          <circle cx="70" cy="70" r="54" fill="none" stroke="#e2e8f0" strokeWidth="12" />
          <circle
            cx="70"
            cy="70"
            r="54"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 70 70)"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-3xl font-semibold text-slate-900">{value}%</p>
          <p className="text-sm text-slate-500">score</p>
        </div>
      </div>
      <p className="text-sm font-medium text-slate-700">{label}</p>
    </div>
  )
}

export default ProgressRing
