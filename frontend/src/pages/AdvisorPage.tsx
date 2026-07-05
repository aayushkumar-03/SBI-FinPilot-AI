const AdvisorPage = () => {
  return (
    <section className="space-y-6">
      <div className="glass-card rounded-2xl p-8">
        <h2 className="text-2xl font-semibold text-slate-900">AI Advisor</h2>
        <p className="mt-2 text-sm text-slate-500">Interact with your proactive banking agent and take immediate actions.</p>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">FinPilot says</p>
          <p className="mt-4 text-lg font-semibold text-slate-900">Your salary has cleared. Transfer 12% to your travel goal and schedule a bill payment for next week.</p>
          <button className="mt-6 rounded-3xl bg-sbiBlue px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800">
            Review recommendations
          </button>
        </div>
      </div>
    </section>
  )
}

export default AdvisorPage
