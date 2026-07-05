const SupportPage = () => {
  return (
    <section className="space-y-6">
      <div className="glass-card rounded-2xl p-8">
        <h2 className="text-2xl font-semibold text-slate-900">Support</h2>
        <p className="mt-2 text-sm text-slate-500">Reach out to SBI FinPilot support and get help with your banking workflows.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-slate-900">Agentic Help</h3>
          <p className="mt-3 text-sm text-slate-600">Ask the AI to explain your latest transaction, recommend a savings plan, or verify payment status.</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Contact details</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li>Phone: 1800-123-456</li>
            <li>Email: support@finpilot.sbi</li>
            <li>Chat: Available 24/7 in-app</li>
          </ul>
        </div>
      </div>
    </section>
  )
}

export default SupportPage
