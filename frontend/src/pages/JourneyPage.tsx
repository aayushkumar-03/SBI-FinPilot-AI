import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  HiCheckCircle, 
  HiLockClosed, 
  HiPlay, 
  HiFlag, 
  HiSparkles,
  HiArrowRight,
  HiMap
} from 'react-icons/hi2'
import { useAuth } from '../contexts/AuthContext'
import { dataService } from '../services/apiService'

interface JourneyStep {
  title: string
  status: 'completed' | 'active' | 'recommended' | 'locked'
  description: string
  target_amount?: string
  current_amount?: string
  action_label?: string
  action_url?: string
}

interface JourneyResponse {
  steps: JourneyStep[]
  current_stage: string
  next_milestone: string
}

const defaultJourney: JourneyResponse = {
  steps: [
    {
      title: 'Emergency Fund',
      status: 'completed',
      description: 'Establish a 6-month living expenses buffer to insulate against job losses or medical emergencies.',
      target_amount: '₹ 5,00,000',
      current_amount: '₹ 9,85,000',
      action_label: 'View Savings',
      action_url: '/accounts'
    },
    {
      title: 'Education Financing',
      status: 'completed',
      description: 'Clear high-interest student obligations or secure study grants for upskilling.',
      target_amount: '₹ 15,00,000',
      current_amount: '₹ 15,00,000',
      action_label: 'Check Eligibility',
      action_url: '/loan-advisor'
    },
    {
      title: 'Credit Score Booster',
      status: 'completed',
      description: 'Acquire your first SBI Credit Card to build a robust CIBIL trajectory via prompt repayments.',
      target_amount: 'Score > 750',
      current_amount: 'Score: 780',
      action_label: 'View Card Perks',
      action_url: '/recommendations'
    },
    {
      title: 'Wealth Compounding SIP',
      status: 'active',
      description: 'Deploy surplus monthly cash flows into tax-saving mutual funds and index equity SIPs.',
      target_amount: '₹ 25,000/mo',
      current_amount: '₹ 15,000/mo',
      action_label: 'Adjust SIP Goals',
      action_url: '/goals'
    },
    {
      title: 'Home Ownership',
      status: 'recommended',
      description: 'Leverage SBI Shaurya Home Loan concession rates to lock in your primary residence mortgage.',
      target_amount: '₹ 75,000/mo EMI',
      current_amount: '₹ 0/mo EMI',
      action_label: 'Estimate Home Loan',
      action_url: '/loan-advisor'
    },
    {
      title: 'Retirement Gold Planning',
      status: 'locked',
      description: 'Create a tax-shielded pension buffer via SBI National Pension System (NPS) allocations.',
      target_amount: '₹ 2.5 Crores',
      current_amount: '₹ 12 Lakhs',
      action_label: 'Unlock Plan',
      action_url: '/recommendations'
    }
  ],
  current_stage: 'Wealth Accumulation & Investing',
  next_milestone: 'SBI Home Loan Pre-Approval'
}

const JourneyPage = () => {
  const { token } = useAuth()
  const [journey, setJourney] = useState<JourneyResponse>(defaultJourney)
  const [loading, setLoading] = useState<boolean>(false)

  useEffect(() => {
    if (!token) return
    const fetchJourney = async () => {
      setLoading(true)
      try {
        const data = await dataService.getFinancialJourney(token)
        if (data && data.steps) {
          setJourney(data)
        }
      } catch (error) {
        console.error('Failed to load financial journey:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchJourney()
  }, [token])

  // Get status color tokens
  const getStatusBadge = (status: JourneyStep['status']) => {
    switch (status) {
      case 'completed':
        return (
          <span className="flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
            <HiCheckCircle className="h-4.5 w-4.5" /> Completed
          </span>
        )
      case 'active':
        return (
          <span className="relative flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700">
            <span className="absolute -left-0.5 -top-0.5 h-2 w-2 rounded-full bg-blue-500 animate-ping" />
            <HiPlay className="h-4.5 w-4.5" /> Active Phase
          </span>
        )
      case 'recommended':
        return (
          <span className="flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-bold text-indigo-700">
            <HiSparkles className="h-4.5 w-4.5" /> Recommended
          </span>
        )
      case 'locked':
      default:
        return (
          <span className="flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-bold text-slate-500">
            <HiLockClosed className="h-4.5 w-4.5" /> Locked
          </span>
        )
    }
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <section className="glass-card rounded-2xl p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-sbiBlue/10 p-3.5 text-sbiBlue">
              <HiMap className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Milestone Roadmap</p>
              <h1 className="mt-1 text-3xl font-semibold text-slate-900">Your Smart Financial Journey</h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                A structured roadmap custom-built from your financial telemetry to guide you from basic emergency reserves to housing assets and retirement wealth.
              </p>
            </div>
          </div>
          <div className="rounded-[1.8rem] bg-slate-905 p-6 text-white bg-slate-900 shadow-lg border border-slate-800">
            <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Current Phase</span>
            <p className="mt-1 text-base font-bold text-white">{journey.current_stage}</p>
            <div className="mt-3 border-t border-slate-800 pt-3 flex items-center gap-2">
              <HiFlag className="h-4 w-4 text-sbiGold" />
              <span className="text-xs text-slate-300">Next Target: <strong className="text-white">{journey.next_milestone}</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Timeline layout */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left 2 Cols: Timeline cards */}
        <div className="lg:col-span-2 space-y-6 relative pl-8 before:absolute before:left-3 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200">
          {journey.steps.map((step, index) => {
            const isCompleted = step.status === 'completed'
            const isActive = step.status === 'active'
            const isLocked = step.status === 'locked'

            return (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                key={step.title}
                className={`relative rounded-3xl border p-6 transition duration-300 ${
                  isActive 
                    ? 'border-blue-200 bg-blue-50/10 shadow-md ring-1 ring-blue-100/50' 
                    : isLocked 
                      ? 'border-slate-100 bg-slate-50/50 opacity-75' 
                      : 'border-slate-200 bg-white hover:shadow-sm'
                }`}
              >
                {/* Stepper Bullet Node */}
                <div className={`absolute -left-[2.4rem] top-7 flex h-7 w-7 items-center justify-center rounded-full border-2 transition ${
                  isCompleted 
                    ? 'bg-emerald-500 border-emerald-600 text-white' 
                    : isActive 
                      ? 'bg-blue-500 border-blue-600 text-white ring-4 ring-blue-100' 
                      : 'bg-white border-slate-300 text-slate-400'
                }`}>
                  {isCompleted ? (
                    <HiCheckCircle className="h-5 w-5" />
                  ) : (
                    <span className="text-xs font-black">{index + 1}</span>
                  )}
                </div>

                {/* Card Title & Status Badge */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <h3 className={`text-lg font-bold ${isLocked ? 'text-slate-500' : 'text-slate-900'}`}>{step.title}</h3>
                  <div className="self-start sm:self-auto">
                    {getStatusBadge(step.status)}
                  </div>
                </div>

                {/* Description details */}
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{step.description}</p>

                {/* Tracker details */}
                {(step.target_amount || step.current_amount) && (
                  <div className="mt-4 flex flex-wrap items-center gap-6 rounded-2xl bg-slate-50 border border-slate-100 p-4">
                    {step.current_amount && (
                      <div>
                        <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">Current Status</span>
                        <span className={`text-sm font-bold ${isCompleted ? 'text-emerald-700' : 'text-slate-800'}`}>{step.current_amount}</span>
                      </div>
                    )}
                    {step.target_amount && (
                      <div>
                        <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">Milestone Target</span>
                        <span className="text-sm font-semibold text-slate-600">{step.target_amount}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Navigation CTA button */}
                {!isLocked && step.action_label && step.action_url && (
                  <div className="mt-5 flex justify-end">
                    <Link 
                      to={step.action_url}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                        isCompleted 
                          ? 'text-slate-600 bg-slate-100 hover:bg-slate-200' 
                          : 'text-white bg-sbiBlue hover:bg-slate-800 shadow-sm'
                      }`}
                    >
                      {step.action_label} <HiArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>

        {/* Right 1 Col: Stage Insights */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-900">Journey Insights</h3>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Your financial milestones are dynamic. Earning more, setting up goals, or maintaining low credit utilization will instantly push you to the next phase.
            </p>
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-xs">
                <span className="font-bold text-emerald-800">✅ Emergency fund secure</span>
                <p className="mt-1 text-emerald-700 leading-normal">
                  With over ₹9.8L in liquid balances, you have secured step 1 of your journey!
                </p>
              </div>
              <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4 text-xs">
                <span className="font-bold text-blue-800">📈 Goal acceleration active</span>
                <p className="mt-1 text-blue-700 leading-normal">
                  Adjusting your goal timeline raises match score triggers for step 5 (Home Ownership).
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-indigo-900 to-slate-900 p-6 text-white shadow-md border border-indigo-950">
            <h4 className="text-sm uppercase tracking-wider text-indigo-200 font-bold">Proactive Tip</h4>
            <p className="mt-3 text-xs leading-relaxed text-indigo-100">
              Clear your small monthly balances early. A CIBIL rating bump will unlock low-interest mortgage rates for your upcoming housing milestones.
            </p>
            <Link to="/recommendations" className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-300 hover:text-white transition">
              Explore SBI cards <HiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default JourneyPage
