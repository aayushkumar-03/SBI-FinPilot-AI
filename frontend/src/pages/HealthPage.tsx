import { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import ProgressRing from '../components/ProgressRing'
import { spendingCategories } from '../services/mockData'
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { useAuth } from '../contexts/AuthContext'
import { dataService } from '../services/apiService'

const scoreBreakdownDefault = [
  { name: 'Budget', score: 92, description: 'Spending is controlled and predictable' },
  { name: 'Savings', score: 87, description: 'Savings rate stays healthy' },
  { name: 'Risk', score: 80, description: 'Debt profile remains manageable' },
]

const monthlyData = [
  { month: 'Apr', value: 220000 },
  { month: 'May', value: 204000 },
  { month: 'Jun', value: 190000 },
  { month: 'Jul', value: 184000 },
]

const healthStatsDefault = [
  { label: 'Savings', value: '₹ 9.8L', note: 'Emergency reserve' },
  { label: 'Investments', value: '₹ 6.2L', note: 'Mutual funds + SIP' },
  { label: 'Debt', value: '₹ 2.1L', note: 'Personal loan balance' },
  { label: 'Emergency fund', value: '6 months', note: 'Well covered' },
  { label: 'Credit usage', value: '32%', note: 'Below recommended' },
]

const HealthPage = () => {
  const { token } = useAuth()
  const [overallScore, setOverallScore] = useState<number>(87)
  const [categories, setCategories] = useState<any[]>(scoreBreakdownDefault)
  const [stats, setStats] = useState<any[]>(healthStatsDefault)
  const [insights, setInsights] = useState<string[]>([
    'Increase your debt savings buffer by 15% to improve your score.',
    'Activate proactive credit alerts for high-risk transactions',
    'Your travel fund is on track'
  ])

  useEffect(() => {
    if (!token) return

    const loadHealth = async () => {
      try {
        const data = await dataService.getFinancialHealth(token)
        setOverallScore(data.overall_score)
        
        const descMap: Record<string, string> = {
          'Budget': 'Spending is controlled and predictable',
          'Savings': 'Savings rate stays healthy',
          'Risk': 'Debt profile remains manageable'
        }
        
        const mappedCats = data.category_scores.map((cat: any) => ({
          name: cat.name,
          score: cat.score,
          description: descMap[cat.name] || 'Category health score'
        }))
        setCategories(mappedCats)

        const mappedStats = [
          { label: 'Savings', value: data.savings, note: 'Emergency reserve' },
          { label: 'Investments', value: data.investments, note: 'Mutual funds + SIP' },
          { label: 'Debt', value: data.debt, note: 'Personal loan balance' },
          { label: 'Emergency fund', value: data.emergency_fund, note: 'Well covered' },
          { label: 'Credit usage', value: data.credit_usage, note: 'Below recommended' },
        ]
        setStats(mappedStats)

        if (data.ai_insights && data.ai_insights.length > 0) {
          setInsights(data.ai_insights)
        }
      } catch (error) {
        console.error('Failed to load health metrics:', error)
      }
    }

    loadHealth()
  }, [token])

  const averageScore = useMemo(() => Math.round(categories.reduce((sum, item) => sum + item.score, 0) / categories.length), [categories])

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-2xl p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Financial Health</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Your wealth score</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              FinPilot monitors your savings, spending, debt, and risk exposure in real-time to keep your finances resilient.
            </p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-5 text-slate-700 shadow-sm">
            <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Health level</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">Excellent</p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6">
            <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-center lg:justify-between">
              <ProgressRing value={overallScore} label="Overall financial health" />
              <div className="flex-1">
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Score snapshot</p>
                <p className="mt-3 text-4xl font-semibold text-slate-900">{averageScore}/100</p>
                <p className="mt-2 text-sm leading-7 text-slate-600">Your financial profile is strong and supports additional goals like travel, home purchase, and emergency funding.</p>
              </div>
            </div>
          </motion.div>

          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-slate-900">Category strength</h2>
            <div className="mt-5 space-y-4">
              {categories.map((item) => (
                <div key={item.name} className="rounded-3xl border border-slate-100 bg-slate-50 px-4 py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      <p className="text-sm text-slate-500">{item.description}</p>
                    </div>
                    <p className="text-xl font-semibold text-slate-900">{item.score}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-slate-900">Spending composition</h2>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={spendingCategories} dataKey="value" nameKey="name" outerRadius={90} innerRadius={42} paddingAngle={4}>
                    {spendingCategories.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-slate-900">Spending trend</h2>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#0ea5e9" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {stats.map((item) => (
          <div key={item.label} className="glass-card rounded-xl p-4">
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">{item.value}</p>
            <p className="mt-1 text-sm text-slate-500">{item.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="glass-card rounded-2xl p-6">
          <p className="text-sm uppercase tracking-[0.16em] text-slate-500">AI suggestion</p>
          <p className="mt-4 text-lg font-semibold text-slate-900">{insights[0] || 'Increase your debt savings buffer by 15% to improve your score.'}</p>
          <p className="mt-3 text-sm leading-6 text-slate-600">Rebalancing the upcoming salary credits can optimize your risk-adjusted profile while keeping EMI comfortable.</p>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Recommendation</p>
          <p className="mt-4 text-lg font-semibold text-slate-900">{insights[1] || 'Activate proactive credit alerts'}</p>
          <p className="mt-3 text-sm leading-6 text-slate-600">Allow FinPilot to monitor 24/7 for unusual payments and notify you instantly.</p>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Goal alignment</p>
          <p className="mt-4 text-lg font-semibold text-slate-900">{insights[2] || 'Your travel fund is on track'}</p>
          <p className="mt-3 text-sm leading-6 text-slate-600">Continue auto transfers at the same rate and the goal will complete in 9 months.</p>
        </div>
      </div>
    </div>
  )
}

export default HealthPage
