import { 
  HiSparkles, 
  HiCheckCircle, 
  HiAcademicCap, 
  HiCreditCard, 
  HiChartBar, 
  HiBell, 
  HiCheck, 
  HiShieldExclamation,
  HiClipboardList
} from 'react-icons/hi'

interface ChatBubbleProps {
  message: string
  fromUser?: boolean
}

const ChatBubble = ({ message, fromUser }: ChatBubbleProps) => {
  if (fromUser) {
    return (
      <div className="ml-auto rounded-3xl bg-sbiBlue px-5 py-4 text-white max-w-xl shadow-sm">
        <p className="text-sm leading-6">{message}</p>
      </div>
    )
  }

  // Attempt to parse structured response from Agent Orchestrator
  let data: any = null
  try {
    if (message.startsWith('{') && message.endsWith('}')) {
      data = JSON.parse(message)
    }
  } catch (e) {
    // Ignore and render as plain text
  }

  if (!data || !data.intent || !data.structured_response) {
    return (
      <div className="mr-auto rounded-3xl bg-slate-100 px-5 py-4 text-slate-900 max-w-xl border border-slate-200/50 shadow-sm">
        <p className="text-sm leading-6 whitespace-pre-wrap">{message}</p>
      </div>
    )
  }

  const { intent, agent_name, structured_response: res } = data

  return (
    <div className="mr-auto w-full max-w-2xl glass-card rounded-2xl p-6">
      {/* Header showing Active Agent */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-sbiBlue/10 p-2 text-sbiBlue">
            <HiSparkles className="h-5 w-5 animate-pulse text-sbiGold" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold">Active Agent</p>
            <h4 className="text-sm font-semibold text-slate-900">{agent_name}</h4>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 border border-slate-200/45">
          Intent: {intent.replace('_', ' ')}
        </span>
      </div>

      {/* Structured Widgets per Agent */}
      {intent === 'financial_coach' && (
        <div className="space-y-4">
          <p className="text-sm italic text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
            "{res.coach_advice}"
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Recommended Habit</span>
              <p className="mt-2 text-sm text-slate-800 font-medium">{res.recommended_habit}</p>
            </div>
            <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4 flex flex-col justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">Score Impact</span>
              <p className="mt-2 text-lg font-bold text-slate-900">+{res.relationship_score_impact} Relationship Impact</p>
            </div>
          </div>
          {res.action_steps && res.action_steps.length > 0 && (
            <div className="pt-2">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Suggested Action Steps</h5>
              <div className="space-y-2">
                {res.action_steps.map((step: string) => (
                  <div key={step} className="flex items-center gap-2 text-sm text-slate-700 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100">
                    <HiCheckCircle className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {intent === 'loan_advisor' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Eligibility Estimate</h5>
            <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-2xl font-bold text-slate-900">
                  ₹ {Number(res.max_eligible_amount || 0).toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-slate-500 mt-1">Maximum eligible amount for {res.loan_type} loan</p>
              </div>
              <div className="rounded-xl bg-white px-4 py-2.5 shadow-sm border border-slate-100 text-center">
                <span className="text-[10px] uppercase font-semibold text-slate-400">Match strength</span>
                <p className="text-lg font-bold text-sbiBlue mt-0.5">{res.eligibility_score}%</p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/70 p-4">
              <span className="text-xs text-slate-500 uppercase tracking-wider">Suggested tenure</span>
              <p className="mt-2 text-base font-bold text-slate-900">{res.suggested_tenure_years} Years</p>
            </div>
            <div className="rounded-2xl border border-slate-200/70 p-4">
              <span className="text-xs text-slate-500 uppercase tracking-wider">Estimated EMI</span>
              <p className="mt-2 text-base font-bold text-slate-900">
                ₹ {Number(res.estimated_emi || 0).toLocaleString('en-IN')}/mo
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed py-1">{res.ai_reasoning}</p>

          {res.documents_required && res.documents_required.length > 0 && (
            <div className="pt-2">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1">
                <HiClipboardList className="h-4 w-4 text-sbiBlue" /> Documents Checklist
              </h5>
              <div className="grid gap-2 sm:grid-cols-2">
                {res.documents_required.map((doc: string) => (
                  <div key={doc} className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50 px-3 py-2.5 rounded-xl border border-slate-100">
                    <HiCheck className="h-4 w-4 text-sbiBlue flex-shrink-0" />
                    <span>{doc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {intent === 'spending_insights' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
              <span className="text-[10px] uppercase font-semibold text-slate-500">Monthly spend</span>
              <p className="mt-2 text-lg font-bold text-slate-900">
                ₹ {Number(res.monthly_spend_total || 0).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
              <span className="text-[10px] uppercase font-semibold text-slate-500">Peak Category</span>
              <p className="mt-2 text-sm font-semibold text-slate-900 truncate">{res.highest_category}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
              <span className="text-[10px] uppercase font-semibold text-slate-500">Budget Adherence</span>
              <p className="mt-2 text-lg font-bold text-slate-900">{res.budget_adherence_percent}%</p>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Savings insight</h5>
            <p className="mt-2 text-sm text-slate-800 leading-relaxed font-medium">{res.savings_recommendation}</p>
          </div>

          {res.unusual_spending_detected && res.anomalies && res.anomalies.length > 0 && (
            <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-4">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                <HiShieldExclamation className="h-5 w-5 text-rose-600" /> Spending Anomalies Detected
              </h5>
              <ul className="mt-3 space-y-1 text-xs text-rose-800 list-disc list-inside">
                {res.anomalies.map((an: string) => (
                  <li key={an} className="leading-relaxed">{an}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {intent === 'goal_planner' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Savings plan for</p>
              <h4 className="text-lg font-bold text-slate-900 mt-0.5">{res.goal_name}</h4>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold border ${
              res.feasibility_rating === 'High' 
                ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                : res.feasibility_rating === 'Medium' 
                ? 'bg-amber-100 text-amber-800 border-amber-200' 
                : 'bg-rose-100 text-rose-800 border-rose-200'
            }`}>
              Feasibility: {res.feasibility_rating}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/70 p-4">
              <span className="text-xs text-slate-500 uppercase tracking-wider">Required monthly SIP</span>
              <p className="mt-2 text-lg font-bold text-slate-900">
                ₹ {Number(res.monthly_savings_needed || 0).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/70 p-4">
              <span className="text-xs text-slate-500 uppercase tracking-wider">Timeline target</span>
              <p className="mt-2 text-lg font-bold text-slate-900">{res.months_to_target} Months</p>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100 text-sm text-slate-700 leading-relaxed">
            <span className="text-xs uppercase font-semibold text-slate-400">Projection Analysis</span>
            <p className="mt-2 font-medium">{res.prediction_analysis}</p>
          </div>

          {res.suggested_adjustments && res.suggested_adjustments.length > 0 && (
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Adjustments to reach target</h5>
              <div className="space-y-2">
                {res.suggested_adjustments.map((adj: string) => (
                  <div key={adj} className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50 px-3 py-2.5 rounded-xl border border-slate-100">
                    <HiCheck className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                    <span>{adj}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {intent === 'product_recommendation' && (
        <div className="space-y-4">
          <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Tailored SBI Offers</h5>
          <div className="grid gap-4 md:grid-cols-2">
            {res.recommended_products && res.recommended_products.map((prod: any) => (
              <div key={prod.product_name} className="rounded-2xl border border-slate-200 p-4 bg-white hover:shadow-md transition flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-sm font-semibold text-slate-950 leading-snug">{prod.product_name}</h4>
                    <span className="rounded-full bg-sbiBlue/5 px-2 py-0.5 text-[10px] font-bold text-sbiBlue">
                      {prod.match_score}% Match
                    </span>
                  </div>
                  <p className="mt-3 text-xs text-slate-600 leading-relaxed">{prod.benefit_summary}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-slate-900 bg-slate-50 -mx-4 -mb-4 p-3 rounded-b-2xl">
                  {prod.interest_rate_or_details}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100 text-xs text-slate-700 leading-relaxed mt-2">
            <span className="text-[10px] uppercase font-bold text-slate-400">AI Suggested Strategy</span>
            <p className="mt-2 font-medium">{res.investment_allocation_strategy}</p>
          </div>
        </div>
      )}

      {intent === 'smart_notification' && (
        <div className="space-y-4">
          <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Proactive Alerts Summary</h5>
          <div className="space-y-3">
            {res.notifications && res.notifications.map((notif: any) => (
              <div key={notif.title} className={`rounded-2xl border p-4 flex items-start gap-4 transition shadow-sm ${
                notif.unread ? 'border-sbiBlue/20 bg-white' : 'border-slate-200 bg-slate-50/50'
              }`}>
                <HiBell className={`mt-0.5 h-5 w-5 flex-shrink-0 ${
                  notif.badge === 'High' ? 'text-rose-600' : notif.badge === 'Medium' ? 'text-amber-500' : 'text-blue-500'
                }`} />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <h4 className="text-sm font-semibold text-slate-900">{notif.title}</h4>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                        notif.badge === 'High' 
                          ? 'bg-rose-100 text-rose-800' 
                          : notif.badge === 'Medium' 
                          ? 'bg-amber-100 text-amber-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {notif.badge}
                      </span>
                      <span className="text-[10px] text-slate-400">{notif.time}</span>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{notif.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ChatBubble
