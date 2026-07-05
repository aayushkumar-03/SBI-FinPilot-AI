import { useEffect, useState } from 'react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { useAuth } from '../contexts/AuthContext'
import { dataService, dashboardService } from '../services/apiService'

const defaultChartData = [
  { name: 'May', spending: 280000 },
  { name: 'Jun', spending: 260000 },
  { name: 'Jul', spending: 248900 },
]

const InsightsPage = () => {
  const { token } = useAuth()
  const [chartData, setChartData] = useState(defaultChartData)
  const [insights, setInsights] = useState<any[]>([])
  const [proactiveActions, setProactiveActions] = useState<any[]>([])
  const [healthData, setHealthData] = useState<any>(null)

  useEffect(() => {
    if (!token) return

    const loadInsights = async () => {
      try {
        const ins = await dataService.getInsights(token)
        setInsights(ins)

        const proactives = await dashboardService.getProactiveActions(token)
        setProactiveActions(proactives)

        const health = await dataService.getFinancialHealth(token)
        setHealthData(health)
      } catch (error) {
        console.error('Failed to load insights page data:', error)
      }
    }
    loadInsights()
  }, [token])

  return (
    <section className="space-y-6">
      <div className="glass-card rounded-2xl p-8">
        <h2 className="text-2xl font-semibold text-slate-900">Insights and Predictions</h2>
        <p className="mt-2 text-sm text-slate-500">Monitor your cash flow and let the AI suggest tailored improvements.</p>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-slate-900">Spending trend</h3>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip formatter={(value) => `₹ ${Number(value).toLocaleString()}`} />
                <Line type="monotone" dataKey="spending" stroke="#0ea5e9" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">AI forecast</h3>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Based on your recent expense patterns, FinPilot predicts an upcoming cash buffer if no discretionary spend is added.
            </p>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="glass-card rounded-2xl p-4">
              <p className="text-sm text-slate-500">Savings Opportunity</p>
              <p className="mt-2 text-xl font-semibold text-slate-900">
                {healthData ? healthData.savings : '₹ 9.8L'}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <p className="text-sm text-slate-500">Credit utilization</p>
              <p className="mt-2 text-xl font-semibold text-slate-900">
                {healthData ? healthData.credit_usage : '32%'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {(insights.length > 0 || proactiveActions.length > 0) && (
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-slate-900">AI Proactive Suggestions</h3>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {proactiveActions.map((action) => (
              <div key={action.action_id} className="rounded-3xl bg-slate-50 p-5 border border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-blue-700">
                    {action.source_agent}
                  </span>
                  <span className="text-xs text-slate-500 uppercase tracking-wider">{action.action_id}</span>
                </div>
                <h4 className="mt-3 font-semibold text-slate-900">{action.title}</h4>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{action.description}</p>
              </div>
            ))}

            {insights.map((ins) => (
              <div key={ins.insight_id} className="rounded-3xl bg-emerald-50/50 p-5 border border-emerald-100/50">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700">
                    {ins.type}
                  </span>
                  <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-700">
                    {ins.priority}
                  </span>
                </div>
                <h4 className="mt-3 font-semibold text-slate-900">{ins.summary}</h4>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{ins.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

export default InsightsPage
