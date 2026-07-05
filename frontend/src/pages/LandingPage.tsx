import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const LandingPage = () => {
  return (
    <main className="bg-slate-950 text-white">
      <section className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-10 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-400">SBI Hackathon GFF 2026</p>
            <h1 className="mt-6 text-5xl font-semibold leading-tight text-white sm:text-6xl">SBI FinPilot AI</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              A modern premium banking platform with proactive AI that manages your cash flow, advice, goals, and safety without waiting for you to ask.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link to="/sign-in" className="inline-flex items-center justify-center rounded-full bg-sbiGold px-8 py-4 text-sm font-semibold uppercase tracking-[0.16em] text-slate-950 transition hover:bg-yellow-400">
                Get Started
              </Link>
              <Link to="/sign-up" className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-8 py-4 text-sm font-semibold uppercase tracking-[0.16em] text-white transition hover:border-white">
                Create Account
              </Link>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }} className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-10 shadow-2xl shadow-slate-950/40">
            <div className="rounded-[1.75rem] bg-slate-950 p-8 shadow-inner shadow-slate-950/50">
              <div className="flex items-center justify-between rounded-3xl bg-slate-900 px-6 py-5">
                <div>
                  <p className="text-sm uppercase tracking-[0.18em] text-slate-400">AI banking</p>
                  <h2 className="mt-3 text-3xl font-semibold text-white">Proactive finance monitoring</h2>
                </div>
              </div>
              <div className="mt-8 space-y-6 text-slate-300">
                <div className="rounded-3xl bg-slate-900 p-5">
                  <p className="font-semibold text-white">Intelligent alerts</p>
                  <p className="mt-2 text-sm text-slate-400">Receive personalized reminders before your next EMI and bill due dates.</p>
                </div>
                <div className="rounded-3xl bg-slate-900 p-5">
                  <p className="font-semibold text-white">Smart recommendations</p>
                  <p className="mt-2 text-sm text-slate-400">Optimize spending and savings with suggestions tailored to your goals.</p>
                </div>
                <div className="rounded-3xl bg-slate-900 p-5">
                  <p className="font-semibold text-white">Secure onboarding</p>
                  <p className="mt-2 text-sm text-slate-400">Use SBI&apos;s authenticated experience with enterprise-level safety.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  )
}

export default LandingPage
