import { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts'
import { spendingCategories, recentTransactions } from '../services/mockData'
import { useAuth } from '../contexts/AuthContext'
import { transactionService, dataService } from '../services/apiService'

const monthlySpendDefault = [
  { month: 'Apr', spend: 210000 },
  { month: 'May', spend: 198000 },
  { month: 'Jun', spend: 190000 },
  { month: 'Jul', spend: 184000 },
]

const categoryDetailsDefault = [
  { label: 'Essentials', amount: '₹ 82,500', change: '+3.2%', color: '#2563eb' },
  { label: 'Travel', amount: '₹ 41,800', change: '-5.1%', color: '#f97316' },
  { label: 'Dining', amount: '₹ 34,200', change: '+1.9%', color: '#a855f7' },
  { label: 'Investments', amount: '₹ 25,400', change: '+6.8%', color: '#14b8a6' },
]

const topExpensesDefault = [
  { name: 'Groceries', amount: '₹ 18,400' },
  { name: 'Fuel', amount: '₹ 12,300' },
  { name: 'Subscriptions', amount: '₹ 7,900' },
]

const savingsSuggestionsDefault = [
  'Reduce dining spend by 8% and reallocate to your emergency fund.',
  'Move ₹ 5,000 from discretionary spend to SIPs this month.',
  'Enable bill-splitting alerts to avoid late payments.',
]

const SpendingPage = () => {
  const { token } = useAuth()
  const [transactions, setTransactions] = useState<any[]>([])
  const [healthData, setHealthData] = useState<any>(null)

  useEffect(() => {
    if (!token) return

    const loadSpendingData = async () => {
      try {
        const txs = await transactionService.getTransactions(token)
        setTransactions(txs)
        const health = await dataService.getFinancialHealth(token)
        setHealthData(health)
      } catch (error) {
        console.error('Failed to load spending details:', error)
      }
    }
    loadSpendingData()
  }, [token])

  // Dynamically calculate category distributions if real transactions are present
  const dynamicCategories = useMemo(() => {
    if (transactions.length === 0) {
      return spendingCategories.map(sc => ({ ...sc, amount: 0 }))
    }

    const totals: Record<string, number> = {}
    let grandTotal = 0
    transactions.forEach((tx) => {
      const cat = tx.category || 'Other'
      const val = Number(tx.amount) || 0
      totals[cat] = (totals[cat] || 0) + val
      grandTotal += val
    })

    if (grandTotal === 0) grandTotal = 1

    const colors = ['#2563eb', '#f97316', '#a855f7', '#14b8a6', '#eab308', '#ec4899']
    return Object.keys(totals).map((cat, index) => ({
      name: cat,
      value: Math.round((totals[cat] / grandTotal) * 100),
      amount: totals[cat],
      color: colors[index % colors.length],
    }))
  }, [transactions])

  const dynamicCategoryDetails = useMemo(() => {
    if (transactions.length === 0) {
      return categoryDetailsDefault
    }
    return dynamicCategories.map((c) => ({
      label: c.name,
      amount: `₹ ${Number(c.amount).toLocaleString('en-IN')}`,
      change: 'Actual',
      color: c.color,
    }))
  }, [dynamicCategories, transactions])

  const dynamicTopExpenses = useMemo(() => {
    if (transactions.length === 0) {
      return topExpensesDefault
    }
    return [...transactions]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 3)
      .map((t) => ({
        name: t.merchant || 'Other',
        amount: `₹ ${Number(t.amount).toLocaleString('en-IN')}`,
      }))
  }, [transactions])

  const dynamicSuggestions = useMemo(() => {
    if (healthData && healthData.ai_insights && healthData.ai_insights.length > 0) {
      return healthData.ai_insights
    }
    return savingsSuggestionsDefault
  }, [healthData])

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-2xl p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Spending Insights</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Your spending behavior</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              Analyze monthly spend, category performance, and high-impact opportunities to optimize cash flow and savings.
            </p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-5 text-slate-700 shadow-sm">
            <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Monthly change</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">-3.1%</p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-slate-900">Monthly spending</h2>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlySpendDefault}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip formatter={(value) => `₹ ${Number(value).toLocaleString()}`} />
                <Line type="monotone" dataKey="spend" stroke="#0ea5e9" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-slate-900">Category share</h2>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={dynamicCategories} dataKey="value" nameKey="name" outerRadius={90} innerRadius={50} paddingAngle={4}>
                  {dynamicCategories.map((entry: any) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-slate-900">Category breakdown</h2>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {dynamicCategoryDetails.map((category) => (
              <div key={category.label} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-500">{category.label}</p>
                    <p className="mt-2 text-2xl font-semibold text-slate-900">{category.amount}</p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-700" style={{ color: category.color }}>
                    {category.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-slate-900">Top expenses</h2>
          <div className="mt-6 space-y-3">
            {dynamicTopExpenses.map((item) => (
              <div key={item.name} className="flex items-center justify-between rounded-3xl bg-slate-50 px-4 py-3">
                <p className="text-sm font-medium text-slate-700">{item.name}</p>
                <p className="text-sm font-semibold text-slate-900">{item.amount}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-slate-900">Savings suggestions</h2>
          <div className="mt-6 space-y-3">
            {dynamicSuggestions.map((item: string) => (
              <div key={item} className="rounded-3xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {item}
              </div>
            ))}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-slate-900">Weekly pattern</h2>
          <div className="mt-6 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ day: 'Mon', value: 34000 }, { day: 'Tue', value: 28000 }, { day: 'Wed', value: 32000 }, { day: 'Thu', value: 25000 }, { day: 'Fri', value: 30000 }, { day: 'Sat', value: 36000 }, { day: 'Sun', value: 29000 }]}> 
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip formatter={(value) => `₹ ${Number(value).toLocaleString()}`} />
                <Bar dataKey="value" fill="#2563eb" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SpendingPage
