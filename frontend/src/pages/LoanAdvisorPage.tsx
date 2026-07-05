import { useMemo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import { dataService, aiService } from '../services/apiService'
import { advisorSteps } from '../services/mockData'

// Import standard HiIcons to ensure consistency
import { 
  HiArrowRight, 
  HiSparkles as SparklesIcon, 
  HiDocumentText as DocumentIcon, 
  HiCalculator as CalculatorIcon, 
  HiAcademicCap as AcademicIcon,
  HiCheckCircle
} from 'react-icons/hi'

const LoanAdvisorPage = () => {
  const { token } = useAuth()
  const [step, setStep] = useState(1)
  const [amount, setAmount] = useState(1500000)
  const [tenure, setTenure] = useState(20)
  const [college, setCollege] = useState('IIM Bangalore')
  const [course, setCourse] = useState('MBA')
  const [loanType, setLoanType] = useState('education') // Default to education loan

  const [rate, setRate] = useState(7.35)
  const [processingTime, setProcessingTime] = useState('48 hours')
  const [eligibility, setEligibility] = useState(88)
  const [documents, setDocuments] = useState<string[]>(['Salary slips', 'Academic proof', 'KYC documents'])
  const [aiSuggestion, setAiSuggestion] = useState('A 20-year tenure keeps the EMI manageable while improving approval strength.')
  const [advantages, setAdvantages] = useState<string[]>(['Lowest interest rates', 'Flexible prepayment'])
  const [isAiLoading, setIsAiLoading] = useState(false)

  // Fetch initial profile-based estimate
  useEffect(() => {
    if (!token) return

    const loadInitialAdvisorData = async () => {
      try {
        const data = await dataService.getLoanAdvisor(token)
        setAmount(data.amount || 1500000)
        setTenure(data.tenure_years || 20)
        setRate(data.rate || 7.35)
        setEligibility(data.eligibility_score || 88)
        setProcessingTime(data.processing_time || '48 hours')
        if (data.documents && data.documents.length > 0) {
          setDocuments(data.documents)
        }
        if (data.ai_suggestion) {
          setAiSuggestion(data.ai_suggestion)
        }
        if (data.college) setCollege(data.college)
        if (data.course) setCourse(data.course)
      } catch (error) {
        console.error('Failed to load initial loan advisor details:', error)
      }
    }
    loadInitialAdvisorData()
  }, [token])

  // Recalculate local estimated EMI based on sliders
  const monthlyRate = rate / 1200
  const emi = useMemo(() => {
    const factor = Math.pow(1 + monthlyRate, tenure * 12)
    if (factor <= 1) return 0
    return Math.round((amount * monthlyRate * factor) / (factor - 1))
  }, [amount, tenure, rate, monthlyRate])

  // Trigger real Gemini estimation based on selected inputs
  const triggerAiEstimation = async () => {
    if (!token) return
    setIsAiLoading(true)
    try {
      const result = await aiService.estimateLoan(token, loanType)
      if (result) {
        setRate(result.interest_rate || result.rate || 7.35)
        setEligibility(result.eligibility_score || 90)
        setProcessingTime(result.processing_time || '48 hours')
        if (result.documents) setDocuments(result.documents)
        if (result.advantages) setAdvantages(result.advantages)
        
        const suggestion = result.advantages && result.advantages.length > 0
          ? `Gemini recommends: ${result.advantages[0]}. Eligible for up to ₹${Number(result.amount || amount).toLocaleString('en-IN')}.`
          : 'Eligible with premium interest rates.'
        setAiSuggestion(suggestion)
      }
    } catch (error) {
      console.error('Gemini AI loan estimation failed:', error)
    } finally {
      setIsAiLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <section className="glass-card rounded-[2rem] p-8 shadow-sm">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">SBI Loan Advisor</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 dark:text-white">Smart Loan Planning</h1>
            <p className="mt-3.5 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Select loan metrics and institution details to generate real-time EMI forecasts and retrieve dynamic checklists.
            </p>
          </div>
          <div className="rounded-[1.6rem] bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-slate-900 dark:to-indigo-950/40 p-5 text-slate-700 dark:text-slate-350 shadow-sm border border-blue-100 dark:border-indigo-900/40 flex flex-col justify-center min-w-[12rem]">
            <p className="text-[10px] uppercase tracking-[0.2em] font-extrabold text-slate-400 dark:text-slate-500">Benchmark Rate</p>
            <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{rate}% <span className="text-xs font-bold text-slate-500">p.a.</span></p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        {/* Left Column: Progress Stepper & Loan Selector */}
        <div className="glass-card rounded-[2rem] p-6 flex flex-col justify-between">
          <div className="space-y-3.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Application Steps</span>
            {advisorSteps.map((item) => (
              <button
                key={item.id}
                onClick={() => setStep(item.id)}
                className={`flex w-full items-start gap-4 rounded-2xl border px-4 py-4 text-left transition duration-300 hover:scale-[1.01] ${
                  step === item.id 
                    ? 'border-sbiBlue/40 bg-white dark:bg-slate-900 shadow-sm' 
                    : 'border-transparent bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-900/30 dark:hover:bg-slate-900/50'
                }`}
              >
                <div className={`mt-0.5 h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${
                  step === item.id 
                    ? 'bg-sbiBlue text-white' 
                    : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}>
                  {item.id}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white leading-none">{item.title}</p>
                  <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 leading-normal">{item.description}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 mt-6">
            <label className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Select Loan Offering</label>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {['education', 'home', 'personal', 'car'].map((type) => (
                <button
                  key={type}
                  onClick={() => setLoanType(type)}
                  className={`rounded-xl py-2 px-3 text-[10px] font-bold uppercase tracking-wider transition ${
                    loanType === type 
                      ? 'bg-sbiBlue text-white shadow-sm' 
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
            <button
              onClick={triggerAiEstimation}
              disabled={isAiLoading}
              className="mt-4 w-full flex items-center justify-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs px-4 py-3 disabled:opacity-50 transition"
            >
              <SparklesIcon className="h-4 w-4 text-sbiGold" />
              {isAiLoading ? 'Analyzing criteria...' : 'Re-estimate with Gemini AI'}
            </button>
          </div>
        </div>

        {/* Right Column: Loan parameters slider and results */}
        <motion.div 
          initial={{ opacity: 0, y: 12 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="glass-card rounded-[2rem] p-6"
        >
          <div className="space-y-6">
            {/* Sliders Grid */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 p-4 border border-slate-200/40 dark:border-slate-800/40">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">Required Amount</label>
                <input
                  type="range"
                  min="500000"
                  max="5000000"
                  step="50000"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="mt-3.5 w-full accent-sbiBlue cursor-pointer"
                />
                <p className="mt-3 text-xl font-black text-sbiBlue dark:text-white">₹ {amount.toLocaleString('en-IN')}</p>
              </div>
              <div className="rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 p-4 border border-slate-200/40 dark:border-slate-800/40">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">Tenure (Years)</label>
                <input
                  type="range"
                  min="5"
                  max="30"
                  value={tenure}
                  onChange={(e) => setTenure(Number(e.target.value))}
                  className="mt-3.5 w-full accent-sbiBlue cursor-pointer"
                />
                <p className="mt-3 text-xl font-black text-sbiBlue dark:text-white">{tenure} Years</p>
              </div>
            </div>

            {/* Selection Options (Institution detail for Education / property parameters) */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 p-4 border border-slate-200/40 dark:border-slate-800/40">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">College / Institute</label>
                <select 
                  value={college} 
                  onChange={(e) => setCollege(e.target.value)} 
                  className="mt-2.5 w-full rounded-xl border border-slate-200/60 bg-white dark:border-slate-800 dark:bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:border-sbiBlue"
                >
                  <option>IIM Bangalore</option>
                  <option>IIT Delhi</option>
                  <option>NMIMS</option>
                  <option>XLRI</option>
                </select>
              </div>
              <div className="rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 p-4 border border-slate-200/40 dark:border-slate-800/40">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Course</label>
                <select 
                  value={course} 
                  onChange={(e) => setCourse(e.target.value)} 
                  className="mt-2.5 w-full rounded-xl border border-slate-200/60 bg-white dark:border-slate-800 dark:bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:border-sbiBlue"
                >
                  <option>MBA</option>
                  <option>B.Tech</option>
                  <option>MCA</option>
                  <option>MS</option>
                </select>
              </div>
            </div>

            {/* Calculations Card */}
            <div className="rounded-2xl bg-gradient-to-br from-blue-50/40 to-indigo-50/20 dark:from-slate-900/60 dark:to-indigo-950/20 p-6 border border-blue-100/50 dark:border-indigo-900/40">
              <div className="flex items-center gap-2">
                <div className="rounded-full bg-sbiBlue/10 p-2 text-sbiBlue dark:text-indigo-400">
                  <CalculatorIcon className="h-5 w-5" />
                </div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500 font-bold">Estimated EMI Forecast</span>
              </div>
              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-3xl font-black text-slate-900 dark:text-white">₹ {emi.toLocaleString('en-IN')}</p>
                  <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">per month @ {rate}% interest p.a.</p>
                </div>
                <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 border border-slate-200/40 dark:border-slate-800/40">
                  <span className="text-[9px] uppercase font-bold text-slate-400">Processing Window</span>
                  <p className="mt-1 text-sm font-bold text-slate-800 dark:text-white">{processingTime}</p>
                </div>
              </div>
            </div>

            {/* Advices grid */}
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200/65 bg-slate-50/30 dark:border-slate-800/65 dark:bg-slate-900/30 p-4 flex flex-col justify-between">
                <span className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400"><AcademicIcon className="h-4 w-4 text-sbiBlue" /> Eligibility score</span>
                <p className="mt-3 text-2xl font-black text-slate-950 dark:text-white">{eligibility}%</p>
                <p className="mt-1.5 text-[10px] leading-relaxed text-slate-400 font-semibold">Matched from profile credentials.</p>
              </div>
              <div className="rounded-2xl border border-slate-200/65 bg-slate-50/30 dark:border-slate-800/65 dark:bg-slate-900/30 p-4 flex flex-col justify-between">
                <span className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400"><DocumentIcon className="h-4 w-4 text-sbiBlue" /> Documents Checklist</span>
                <ul className="mt-3 space-y-1 text-[10px] text-slate-600 dark:text-slate-400 font-medium">
                  {documents.map((doc) => (
                    <li key={doc} className="flex items-center gap-1">
                      <span className="text-emerald-500">✓</span> {doc}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-slate-200/65 bg-slate-50/30 dark:border-slate-800/65 dark:bg-slate-900/30 p-4 flex flex-col justify-between">
                <span className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400"><SparklesIcon className="h-4 w-4 text-sbiBlue" /> AI suggestion</span>
                <p className="mt-3 text-[10px] leading-relaxed text-slate-500 text-slate-600 dark:text-slate-400 font-medium">{aiSuggestion}</p>
              </div>
            </div>

            <button className="w-full flex items-center justify-center gap-2 rounded-2xl bg-sbiBlue px-6 py-3.5 text-xs font-bold text-white transition hover:bg-slate-800 shadow-sm">
              Continue Application
              <HiArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default LoanAdvisorPage
