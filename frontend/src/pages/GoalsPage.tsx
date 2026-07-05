import { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { profileData } from '../services/mockData'
import { useAuth } from '../contexts/AuthContext'
import { dataService } from '../services/apiService'

const GoalsPage = () => {
  const { token } = useAuth()
  const [goals, setGoals] = useState<any[]>(profileData.goals)
  const [title, setTitle] = useState('')
  const [deadline, setDeadline] = useState('')
  const [monthlySavings, setMonthlySavings] = useState('')

  useEffect(() => {
    if (!token) return

    const loadGoals = async () => {
      try {
        const data = await dataService.getGoals(token)
        if (data && data.length > 0) {
          setGoals(data)
        }
      } catch (error) {
        console.error('Failed to load goals:', error)
      }
    }

    loadGoals()
  }, [token])

  const averageProgress = useMemo(() => {
    if (goals.length === 0) return 0
    return Math.round(goals.reduce((acc, item) => acc + item.progress, 0) / goals.length)
  }, [goals])

  const handleAddGoal = async () => {
    if (!title.trim() || !token) return
    try {
      const newGoal = {
        title,
        progress: 0,
        deadline: deadline ? `${deadline}` : '2027-07-04',
        monthly_savings: monthlySavings ? `₹ ${Number(monthlySavings).toLocaleString()}` : '₹ 0',
        prediction: 'On track'
      }
      await dataService.createGoal(token, newGoal)
      
      // Refresh list
      const updated = await dataService.getGoals(token)
      setGoals(updated)
      
      // Clear inputs
      setTitle('')
      setDeadline('')
      setMonthlySavings('')
    } catch (error) {
      console.error('Failed to add goal:', error)
    }
  }

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-2xl p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Goals</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Track your financial targets</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              Stay ahead with a clear view of your savings, travel, and home goals, plus AI-based prediction and monthly contribution guidance.
            </p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-5 text-slate-700 shadow-sm">
            <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Target progress</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">{averageProgress}%</p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-slate-900">Create goal</h2>
          <div className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Goal title</label>
              <input 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10" 
                placeholder="New goal" 
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-slate-700">Deadline</label>
                <input 
                  type="date" 
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10" 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Monthly savings (INR)</label>
                <input 
                  type="number"
                  value={monthlySavings}
                  onChange={(e) => setMonthlySavings(e.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10" 
                  placeholder="12000" 
                />
              </div>
            </div>
            <button 
              onClick={handleAddGoal}
              className="w-full rounded-3xl bg-sbiBlue px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Add goal
            </button>
          </div>
        </motion.div>

        <div className="space-y-6">
          {goals.map((goal, index) => (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }} key={goal.title} className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">{goal.title}</h2>
                <span className="text-sm font-semibold text-slate-600">{goal.progress}%</span>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-sbiBlue" style={{ width: `${goal.progress}%` }} />
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-3xl bg-slate-50 p-3">
                  <p className="text-sm text-slate-500">Deadline</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {goal.deadline && goal.deadline.includes('-') ? goal.deadline : '14 months'}
                  </p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-3">
                  <p className="text-sm text-slate-500">Monthly savings</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {goal.monthly_savings || goal.monthlySavings || '₹ 0'}
                  </p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-3">
                  <p className="text-sm text-slate-500">Prediction</p>
                  <p className="mt-1 font-semibold text-slate-900">{goal.prediction || 'On track'}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default GoalsPage
