import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import StatCard from '../components/StatCard'
import TransactionTable from '../components/TransactionTable'
import NotificationTimeline from '../components/NotificationTimeline'
import { dashboardStats, recentTransactions, notificationItems, productRecommendations } from '../services/mockData'
import { useAuth } from '../contexts/AuthContext'
import { dashboardService, transactionService, dataService } from '../services/apiService'
import { HiTrendingUp, HiSparkles, HiLightningBolt, HiCheck, HiArrowRight } from 'react-icons/hi'

const cashFlow = [
  { month: 'Apr', balance: 1680000 },
  { month: 'May', balance: 1715000 },
  { month: 'Jun', balance: 1780000 },
  { month: 'Jul', balance: 1842500 },
]

const quickActions = [
  { name: 'Pay EMI', desc: 'Auto-debit scheduled' },
  { name: 'Invest Surplus', desc: 'Deploy ₹15,000 into SIP' },
  { name: 'Schedule Transfer', desc: 'Setup recurring rules' },
  { name: 'Enable Alerts', desc: 'Secure high-risk limits' }
]

const defaultTwinData = {
  projections: [
    { month: 'Jul', projected_savings: 985000, projected_debt: 125000, health_score: 87 },
    { month: 'Aug', projected_savings: 1001000, projected_debt: 115000, health_score: 87 },
    { month: 'Sep', projected_savings: 1017000, projected_debt: 105000, health_score: 88 },
    { month: 'Oct', projected_savings: 1033000, projected_debt: 95000, health_score: 88 },
    { month: 'Nov', projected_savings: 1049000, projected_debt: 85000, health_score: 89 },
    { month: 'Dec', projected_savings: 1065000, projected_debt: 75000, health_score: 90 },
    { month: 'Jan', projected_savings: 1081000, projected_debt: 65000, health_score: 91 },
    { month: 'Feb', projected_savings: 1097000, projected_debt: 55000, health_score: 91 },
    { month: 'Mar', projected_savings: 1113000, projected_debt: 45000, health_score: 92 },
    { month: 'Apr', projected_savings: 1129000, projected_debt: 35000, health_score: 93 },
    { month: 'May', projected_savings: 1145000, projected_debt: 25000, health_score: 94 },
    { month: 'Jun', projected_savings: 1161000, projected_debt: 15000, health_score: 95 },
  ],
  goal_timelines: [
    { goal_title: 'Travel Fund', target_months: 14, projected_progress: 91, feasibility_status: 'High' },
    { goal_title: 'Home Downpayment', target_months: 24, projected_progress: 67, feasibility_status: 'Medium' },
    { goal_title: 'Emergency Reserve', target_months: 6, projected_progress: 100, feasibility_status: 'High' }
  ],
  emergency_fund_prediction_months: 5.18,
  risk_score: 24,
  ai_explanation: "Your Financial Twin projection indicates strong cash buffer growth. Over the next 12 months, your savings are projected to scale to ₹11,61,000 while paying down ₹1,10,000 of outstanding debt. This trajectory improves your Financial Health rating to 95/100, maintaining a Low Risk Profile (24/100) and expanding your emergency reserve to 5.18 months of coverage."
}

// Framer Motion Animation Variants
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 100,
      damping: 17
    }
  }
}

// Shimmer Loader Component
const DashboardSkeleton = () => (
  <div className="space-y-10">
    <div className="glass-card rounded-2xl p-8 space-y-4">
      <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-md skeleton-shimmer"></div>
      <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded-md skeleton-shimmer"></div>
      <div className="h-4 w-96 bg-slate-200 dark:bg-slate-800 rounded-md skeleton-shimmer"></div>
    </div>
    
    <div className="grid grid-cols-12 gap-8">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="col-span-12 sm:col-span-6 lg:col-span-3 glass-card rounded-2xl p-6 h-36 flex flex-col justify-between">
          <div className="h-6 w-28 bg-slate-200 dark:bg-slate-800 rounded-2xl skeleton-shimmer"></div>
          <div className="h-10 w-24 bg-slate-200 dark:bg-slate-800 rounded-md skeleton-shimmer"></div>
          <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-md skeleton-shimmer"></div>
        </div>
      ))}
    </div>

    <div className="grid grid-cols-12 gap-8">
      <div className="col-span-12 xl:col-span-8 glass-card rounded-2xl p-8 h-96 flex flex-col justify-between">
        <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded-md skeleton-shimmer"></div>
        <div className="flex-1 mt-6 bg-slate-100 dark:bg-slate-900/50 rounded-xl skeleton-shimmer"></div>
      </div>
      <div className="col-span-12 xl:col-span-4 glass-card rounded-2xl p-8 h-96 flex flex-col gap-4">
        <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded-md skeleton-shimmer"></div>
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-14 bg-slate-100 dark:bg-slate-900 rounded-xl skeleton-shimmer"></div>
        ))}
      </div>
    </div>
  </div>
)

const DashboardPage = () => {
  const { token } = useAuth()
  const [relationshipScore, setRelationshipScore] = useState<number>(92)
  const [stats, setStats] = useState<any[]>(dashboardStats)
  const [transactionsList, setTransactionsList] = useState<any[]>(recentTransactions)
  const [notificationsList, setNotificationsList] = useState<any[]>(notificationItems)
  const [recommendations, setRecommendations] = useState<any[]>(productRecommendations)
  const [twinData, setTwinData] = useState<any>(defaultTwinData)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    if (!token) return

    const loadDashboard = async () => {
      setLoading(true)
      try {
        const summary = await dashboardService.getDashboard(token)
        const txns = await transactionService.getTransactions(token)
        const notifs = await dataService.getNotifications(token)

        setRelationshipScore(summary.relationship_score)

        const mappedStats = [
          { title: 'Financial Health', value: String(summary.financial_health_score), subtitle: 'Excellent Rating', accent: 'from-emerald-500 to-teal-400' },
          { title: 'Savings', value: summary.savings, subtitle: 'Liquid ledger balance', accent: 'from-blue-500 to-indigo-600' },
          { title: 'Monthly Spending', value: summary.monthly_spending, subtitle: 'Within credit thresholds', accent: 'from-orange-400 to-rose-500' },
          { title: 'Upcoming EMI', value: summary.upcoming_emi, subtitle: 'Scheduled auto-debit', accent: 'from-violet-500 to-fuchsia-500' },
        ]

        const mappedTxns = txns.map((t: any) => ({
          id: t.transaction_id,
          merchant: t.merchant,
          category: t.category,
          amount: `₹ ${Number(t.amount).toLocaleString('en-IN')}`,
          date: t.posted_at,
          status: t.status
        }))

        const mappedNotifs = notifs.map((n: any) => ({
          title: n.title,
          badge: n.badge,
          time: n.time,
          detail: n.detail
        }))

        setStats(mappedStats)
        setTransactionsList(mappedTxns.slice(0, 4))
        setNotificationsList(mappedNotifs.slice(0, 3))

        try {
          const twin = await dataService.getFinancialTwin(token)
          if (twin) {
            setTwinData(twin)
          }
        } catch (e) {
          console.error('Failed to load twin projections:', e)
        }

        try {
          const recs = await dataService.getRecommendations(token)
          if (recs && recs.length > 0) {
            setRecommendations(recs.slice(0, 3))
          }
        } catch (e) {
          console.error('Failed to load dashboard recommendations:', e)
        }

      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [token])

  if (loading) {
    return <DashboardSkeleton />
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-10"
    >
      {/* Header Profile Summary card */}
      <motion.section variants={itemVariants} className="glass-card rounded-2xl p-8 shadow-sm">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500">SBI FinPilot ARM</p>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Aarav Mehta's Wealth Desk</h2>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-500 dark:text-slate-400 pt-2">
              Welcome back. Your agentic advisors have evaluated your cash flows, highlighting pre-approved offerings and milestone timelines.
            </p>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-indigo-950/40 p-5 text-slate-700 dark:text-slate-300 shadow-sm border border-blue-100/50 dark:border-indigo-900/30 flex flex-col justify-center min-w-[12rem]">
            <p className="text-[9px] uppercase tracking-[0.2em] font-extrabold text-slate-400 dark:text-slate-500">Relationship Index</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900 dark:text-white">{relationshipScore}</span>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Premium Tier</span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Grid: Stats Cards */}
      <div className="grid grid-cols-12 gap-8">
        {stats.map((stat) => (
          <motion.div key={stat.title} variants={itemVariants} className="col-span-12 sm:col-span-6 lg:col-span-3">
            <StatCard title={stat.title} value={stat.value} note={stat.subtitle} accent={stat.accent} />
          </motion.div>
        ))}
      </div>

      {/* Grid: Cash Flow & Quick Actions */}
      <div className="grid grid-cols-12 gap-8 items-stretch">
        {/* Historical Cash Flow */}
        <motion.section variants={itemVariants} className="col-span-12 xl:col-span-8 glass-card rounded-2xl p-8 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <HiTrendingUp className="h-5 w-5 text-sbiBlue dark:text-indigo-400" /> Historical Cash Flow
              </h2>
              <span className="rounded-full bg-slate-100 dark:bg-slate-800/80 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border border-slate-200/30 dark:border-slate-700/30">Real-time ledger</span>
            </div>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cashFlow} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCash" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#004b86" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#004b86" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                  <XAxis dataKey="month" stroke="#64748b" style={{ fontSize: '11px', fontWeight: 600 }} />
                  <YAxis stroke="#64748b" style={{ fontSize: '11px', fontWeight: 600 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '1rem', border: 'none', color: '#fff', fontSize: '12px' }}
                    formatter={(value) => `₹ ${Number(value).toLocaleString('en-IN')}`} 
                  />
                  <Area type="monotone" name="Balance" dataKey="balance" stroke="#004b86" fillOpacity={1} fill="url(#colorCash)" strokeWidth={3.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.section>

        {/* Quick Actions Panel */}
        <motion.section variants={itemVariants} className="col-span-12 xl:col-span-4 glass-card rounded-2xl p-8 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <HiLightningBolt className="h-5 w-5 text-sbiGold" /> Quick Operations
            </h2>
            <div className="mt-6 space-y-4">
              {quickActions.map((action) => (
                <button key={action.name} className="w-full flex items-center justify-between rounded-2xl bg-slate-50/50 dark:bg-slate-900/40 p-4 border border-slate-200/40 dark:border-slate-800/40 text-left transition duration-300 hover:scale-[1.015] hover:bg-slate-100/50 dark:hover:bg-slate-900/45 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white leading-none">{action.name}</p>
                    <p className="mt-1.5 text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{action.desc}</p>
                  </div>
                  <HiTrendingUp className="h-4 w-4 text-slate-400 rotate-45" />
                </button>
              ))}
            </div>
          </div>
        </motion.section>
      </div>

      {/* Financial Twin Section */}
      <motion.section variants={itemVariants} className="glass-card rounded-2xl p-8 shadow-sm space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              SBI Financial Twin Simulation
            </h2>
            <p className="text-xs text-slate-500 mt-1">Predictive forecast of your 12-month future asset accretion vs. debt obligations.</p>
          </div>
          <span className="mt-2 sm:mt-0 self-start sm:self-auto rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/40">
            🔮 AI Simulation Active
          </span>
        </div>

        <div className="grid grid-cols-12 gap-8 items-stretch">
          {/* Chart Projections */}
          <div className="col-span-12 lg:col-span-8 flex flex-col justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">12-Month Projections (Savings vs Debt)</h4>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={twinData.projections} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorDebt" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                  <XAxis dataKey="month" stroke="#64748b" style={{ fontSize: '11px', fontWeight: 600 }} />
                  <YAxis stroke="#64748b" style={{ fontSize: '11px', fontWeight: 600 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '1rem', border: 'none', color: '#fff', fontSize: '12px' }}
                    formatter={(value) => `₹ ${Number(value).toLocaleString('en-IN')}`} 
                  />
                  <Area type="monotone" name="Projected Savings" dataKey="projected_savings" stroke="#10b981" fillOpacity={1} fill="url(#colorSavings)" strokeWidth={3.5} />
                  <Area type="monotone" name="Projected Debt" dataKey="projected_debt" stroke="#ef4444" fillOpacity={1} fill="url(#colorDebt)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Forecast Metrics Panel */}
          <div className="col-span-12 lg:col-span-4 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Future Health Metrics</h4>
              <div className="space-y-3">
                <div className="rounded-2xl bg-slate-50/50 dark:bg-slate-950/40 p-4 border border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between shadow-sm">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500">Risk Profile Score</span>
                    <p className="text-base font-black text-slate-800 dark:text-white mt-1">{twinData.risk_score} / 100</p>
                  </div>
                  <span className="rounded-full bg-emerald-100/70 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 text-[9px] font-black px-2.5 py-0.5 uppercase tracking-wider border border-emerald-200/40 dark:border-emerald-800/40">Low Risk</span>
                </div>
                <div className="rounded-2xl bg-slate-50/50 dark:bg-slate-950/40 p-4 border border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between shadow-sm">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500">Emergency Fund Length</span>
                    <p className="text-base font-black text-slate-800 dark:text-white mt-1">{twinData.emergency_fund_prediction_months} months</p>
                  </div>
                  <span className="rounded-full bg-blue-100/70 dark:bg-blue-950/60 text-blue-850 dark:text-blue-400 text-[9px] font-black px-2.5 py-0.5 uppercase tracking-wider border border-blue-200/40 dark:border-blue-800/40">Secure</span>
                </div>
              </div>
            </div>

            {/* Goal Timelines */}
            <div className="space-y-3">
              <span className="text-xs uppercase font-bold tracking-wider text-slate-400">Goal Target Feasibility</span>
              <div className="space-y-2">
                {twinData.goal_timelines && twinData.goal_timelines.map((gt: any) => (
                  <div key={gt.goal_title} className="rounded-2xl bg-slate-50/50 dark:bg-slate-900/40 px-4 py-3 border border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-350 shadow-sm">
                    <span>{gt.goal_title}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400 font-bold">{gt.target_months} mos</span>
                      <span className="rounded-full bg-emerald-100/50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-400 text-[8px] font-black px-2 py-0.5 uppercase tracking-wider">{gt.feasibility_status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* AI twin explanation summary card */}
        <div className="rounded-2xl border border-blue-200/60 dark:border-indigo-950/60 bg-blue-50/15 dark:bg-indigo-950/10 p-5 shadow-sm">
          <h4 className="text-xs font-bold uppercase tracking-wider text-sbiBlue dark:text-indigo-400 flex items-center gap-1.5">
            <HiSparkles className="h-4.5 w-4.5 text-sbiGold" /> Gemini Twin Projections Explanation
          </h4>
          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line font-semibold">
            {twinData.ai_explanation}
          </p>
        </div>
      </motion.section>

      {/* Grid: Tailored Recommendation Cards */}
      <motion.section variants={itemVariants} className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <HiSparkles className="h-5 w-5 text-sbiGold" /> Tailored SBI Recommendations
            </h2>
            <p className="text-xs text-slate-500 mt-1">Rule-based matches triggered by your demographic and financial profile.</p>
          </div>
          <span className="rounded-full bg-blue-50 dark:bg-blue-955/40 px-3 py-1 text-[9px] font-black uppercase tracking-wider text-sbiBlue dark:text-indigo-400 border border-blue-100/50 dark:border-indigo-950/40">
            Matching Active
          </span>
        </div>

        <div className="grid grid-cols-12 gap-8 items-stretch">
          {recommendations.slice(0, 3).map((product, index) => (
            <div 
              key={product.title || index} 
              className="col-span-12 md:col-span-6 lg:col-span-4 glass-card rounded-2xl p-6 flex flex-col justify-between h-full hover:border-slate-300 dark:hover:border-slate-700 shadow-sm"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3 border-b border-slate-100/60 dark:border-slate-800/60 pb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">{product.title}</h3>
                    <span className="mt-1.5 inline-block rounded-full bg-slate-100 dark:bg-slate-950 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-slate-800/50">
                      {product.eligibility}
                    </span>
                  </div>
                  {product.confidence_score ? (
                    <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 px-2 py-1 text-center border border-emerald-100/50 dark:border-emerald-900/30">
                      <span className="block text-[7px] uppercase tracking-wider font-extrabold text-emerald-600">Match</span>
                      <span className="text-xs font-black text-emerald-700 dark:text-emerald-400">{product.confidence_score}%</span>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-blue-50 dark:bg-blue-950/30 px-2 py-1 text-center border border-blue-100/50 dark:border-blue-900/30">
                      <span className="block text-[7px] uppercase tracking-wider font-extrabold text-blue-600">Optimal</span>
                      <span className="text-xs font-black text-blue-700 dark:text-blue-400">Match</span>
                    </div>
                  )}
                </div>

                {/* Benefits Checklist */}
                <div className="mt-4 space-y-2.5">
                  <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400">Key Benefits</span>
                  {product.benefits && product.benefits.slice(0, 2).map((benefit: string) => (
                    <div key={benefit} className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-950/20 px-3.5 py-2.5 rounded-xl border border-slate-100/40 dark:border-slate-800/40">
                      <HiCheck className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span className="leading-snug font-medium">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reasoning and Call to Action */}
              <div className="mt-6">
                <p className="text-[10px] text-slate-500 dark:text-slate-400 bg-slate-100/30 dark:bg-slate-900/20 p-3 rounded-xl border border-slate-200/40 dark:border-slate-800/40 leading-relaxed font-semibold">
                  {product.reason}
                </p>
                <button className="mt-4 w-full flex items-center justify-center gap-1.5 rounded-xl bg-sbiBlue py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 dark:hover:bg-slate-700 shadow-sm">
                  Apply now <HiArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Grid: Transactions and Alerts */}
      <div className="grid grid-cols-12 gap-8 items-stretch">
        {/* Recent Transactions */}
        <motion.section variants={itemVariants} className="col-span-12 xl:col-span-8 glass-card rounded-2xl p-8 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Recent Transactions</h2>
              <button className="rounded-xl bg-slate-100 dark:bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition">View all</button>
            </div>
            <div className="mt-6">
              <TransactionTable entries={transactionsList} />
            </div>
          </div>
        </motion.section>

        {/* Agentic Notifications */}
        <motion.section variants={itemVariants} className="col-span-12 xl:col-span-4 glass-card rounded-2xl p-8 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Agentic Notifications</h2>
              <span className="rounded-full bg-emerald-100/70 dark:bg-emerald-950/40 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-400 border border-emerald-200/40 dark:border-emerald-800/40">{notificationsList.length} alert</span>
            </div>
            <div className="mt-6">
              <NotificationTimeline items={notificationsList} />
            </div>
          </div>
        </motion.section>
      </div>
    </motion.div>
  )
}

export default DashboardPage
