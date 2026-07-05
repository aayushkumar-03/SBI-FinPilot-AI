import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { HiArrowRight, HiCheck, HiSparkles } from 'react-icons/hi'
import { useAuth } from '../contexts/AuthContext'
import { dataService } from '../services/apiService'

// Default mock recommendations in case the token is not set
const defaultRecommendations = [
  {
    title: 'SBI Wealth Account',
    eligibility: 'Eligible (Income > ₹20L p.a.)',
    benefits: ['Dedicated relationship manager', 'Zero processing fees on loans', 'Exclusive lounge access'],
    reason: 'Your premium annual income profile places you in our top-tier customer segment.',
    confidence_score: 98
  },
  {
    title: 'SBI Cashback Credit Card',
    eligibility: 'Pre-approved',
    benefits: ['5% cashback on online purchases', '1% fuel surcharge waiver', 'Complimentary domestic lounge access'],
    reason: 'As a salaried professional, this card maximizes savings on your monthly digital spends.',
    confidence_score: 92
  },
  {
    title: 'SBI Shaurya Home Loan',
    eligibility: 'Eligible (Goal tag matched)',
    benefits: ['Concession in interest rates', 'No prepayment penalty', 'Longer tenure options'],
    reason: 'Aligned with your active goal to fund a home downpayment.',
    confidence_score: 90
  }
]

const RecommendationsPage = () => {
  const { token } = useAuth()
  const [recommendations, setRecommendations] = useState<any[]>(defaultRecommendations)

  useEffect(() => {
    if (!token) return
    const fetchRecommendations = async () => {
      try {
        const data = await dataService.getRecommendations(token)
        if (data && data.length > 0) {
          setRecommendations(data)
        }
      } catch (error) {
        console.error('Failed to load recommendations:', error)
      }
    }
    fetchRecommendations()
  }, [token])

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-2xl p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">SBI Recommendation Engine</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Tailored SBI Offers</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              Rule-based matching triggers personalized banking offers matching your income tiers, occupational status, and active financial goals.
            </p>
          </div>
          <div className="rounded-3xl bg-gradient-to-br from-blue-50 to-indigo-50 p-5 text-slate-700 shadow-sm border border-blue-100">
            <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Matching Status</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">🎯 Active Rules</p>
            <p className="mt-1 text-xs text-slate-600">Demographic matching engine enabled</p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {recommendations.map((product, index) => (
          <motion.div 
            initial={{ opacity: 0, y: 16 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: index * 0.08 }} 
            key={product.title} 
            className="glass-card rounded-2xl p-6 flex flex-col justify-between hover:shadow-md transition duration-300"
          >
            <div>
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight leading-snug">{product.title}</h3>
                  <span className="mt-1.5 inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 border border-slate-200/50">
                    {product.eligibility}
                  </span>
                </div>
                <div className="rounded-xl bg-emerald-50 px-2 py-1 text-center border border-emerald-100">
                  <span className="block text-[8px] uppercase tracking-wider font-semibold text-emerald-600">Confidence</span>
                  <span className="text-xs font-black text-emerald-700">{product.confidence_score}%</span>
                </div>
              </div>

              {/* Match Strength Gauge bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400">
                  <span>Match Strength</span>
                  <span>{product.confidence_score}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full" 
                    style={{ width: `${product.confidence_score}%` }} 
                  />
                </div>
              </div>

              {/* Benefits Checklist */}
              <div className="mt-5 space-y-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Key Benefits</span>
                {product.benefits.map((benefit: string) => (
                  <div key={benefit} className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-100">
                    <HiCheck className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span className="leading-normal font-medium">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Why Recommended reasoning card */}
            <div className="mt-6">
              <div className="rounded-2xl border border-blue-50 bg-blue-50/20 p-4 text-xs text-slate-700">
                <p className="font-bold text-sbiBlue flex items-center gap-1">
                  <HiSparkles className="h-4 w-4 text-sbiGold" /> Recommendation Reason
                </p>
                <p className="mt-1.5 leading-relaxed font-medium">{product.reason}</p>
              </div>

              <button className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-sbiBlue py-3 text-xs font-bold text-white transition hover:bg-slate-800 shadow-sm">
                Apply now <HiArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default RecommendationsPage
