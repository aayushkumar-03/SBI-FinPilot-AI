import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { HiMicrophone, HiSparkles, HiCheckCircle, HiArrowRight, HiCpuChip } from 'react-icons/hi2'
import ChatBubble from '../components/ChatBubble'
import { useAuth } from '../contexts/AuthContext'
import { aiService } from '../services/apiService'

const aiPrompts = [
  'Show my next bill due dates',
  'Recommend savings for travel',
  'Check fraud risk for last transaction',
  'Suggest the best loan offer',
]

const AssistantPage = () => {
  const { token } = useAuth()
  
  const [messages, setMessages] = useState([
    { text: 'Hello Aarav! I\'m FinPilot, your AI banking assistant powered by Google Gemini. How can I help you today?', fromUser: false },
  ])

  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [activeStep, setActiveStep] = useState(0) // 0: Idle, 1: Intent Classify, 2: Agent Routing, 3: Gemini Analysis, 4: JSON Validation
  const [lastOrchestration, setLastOrchestration] = useState<{ intent: string; agent: string } | null>(null)

  const handleSend = async (customMessage?: string) => {
    const messageToSend = customMessage || message.trim()
    if (!messageToSend || !token) return

    setMessages((current) => [...current, { text: messageToSend, fromUser: true }])
    if (!customMessage) setMessage('')
    setIsLoading(true)
    
    // Simulate step-by-step pipeline animation
    setActiveStep(1)
    
    const stepTimer1 = setTimeout(() => setActiveStep(2), 600)
    const stepTimer2 = setTimeout(() => setActiveStep(3), 1200)

    try {
      const response = await aiService.sendMessage(token, messageToSend)
      
      // Attempt to inspect intent from response JSON
      try {
        const parsed = JSON.parse(response.reply)
        if (parsed.intent && parsed.agent_name) {
          setLastOrchestration({ intent: parsed.intent, agent: parsed.agent_name })
        }
      } catch (e) {
        // Fallback or non-json reply
      }

      setActiveStep(4)
      setTimeout(() => {
        setMessages((current) => [...current, { text: response.reply, fromUser: false }])
        setActiveStep(0)
      }, 500)

    } catch (error) {
      console.error('Failed to get AI response:', error)
      clearTimeout(stepTimer1)
      clearTimeout(stepTimer2)
      setActiveStep(0)
      setMessages((current) => [
        ...current,
        { 
          text: 'I apologize, but I\'m having trouble processing your request. Please try again in a moment.',
          fromUser: false 
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handlePromptClick = (prompt: string) => {
    handleSend(prompt)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-2xl p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">AI Orchestration</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">SBI FinPilot Agentic Workspace</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              An intent-driven multi-agent router powered by Gemini 2.5 Flash. Requests are classified and handled by specialized financial sub-agents.
            </p>
          </div>
          <div className="rounded-3xl bg-gradient-to-br from-blue-50 to-indigo-50 p-5 text-slate-700 shadow-sm border border-blue-100">
            <p className="text-sm uppercase tracking-[0.16em] text-slate-500">System Mode</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">⚡ Agentic Router</p>
            <p className="mt-1 text-xs text-slate-600">Dynamic Intent Classifier Active</p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.8fr_1fr]">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm flex flex-col h-[550px]">
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {messages.map((item, index) => (
              <motion.div key={`${item.text}-${index}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <ChatBubble message={item.text} fromUser={item.fromUser} />
              </motion.div>
            ))}
            {isLoading && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <div className="mr-auto max-w-sm rounded-3xl bg-slate-200/60 p-4 border border-slate-200">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 animate-pulse">Orchestrator working...</p>
                </div>
              </motion.div>
            )}
          </div>
          
          <div className="mt-6 flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-sm sm:flex-row sm:items-center">
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={isLoading ? "Analyzing intent..." : "Ask the FinPilot Agents (e.g. 'check loan limits')"}
              disabled={isLoading}
              className="flex-1 rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10 resize-none max-h-24 text-sm"
              rows={1}
            />
            <button 
              onClick={() => handleSend()}
              disabled={isLoading || !message.trim()}
              className="inline-flex items-center justify-center rounded-3xl bg-sbiBlue px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Request
            </button>
          </div>
        </div>

        <aside className="space-y-6">
          {/* Active AI Pipeline */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-sm uppercase tracking-[0.18em] text-slate-500 font-semibold mb-5 flex items-center gap-2">
              <HiCpuChip className="h-5 w-5 text-sbiBlue" /> Orchestration Workflow
            </h3>
            
            <div className="relative border-l border-slate-200 ml-3 space-y-6">
              {/* Step 1 */}
              <div className="relative pl-6">
                <div className={`absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-2 transition ${
                  activeStep === 1 ? 'bg-sbiBlue border-sbiBlue animate-ping' : activeStep > 1 ? 'bg-emerald-500 border-emerald-500' : 'bg-white border-slate-300'
                }`} />
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">1. Intent Classification</h4>
                <p className="text-xs text-slate-500 mt-1">Detect user intent from request query parameters</p>
              </div>

              {/* Step 2 */}
              <div className="relative pl-6">
                <div className={`absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-2 transition ${
                  activeStep === 2 ? 'bg-sbiBlue border-sbiBlue animate-ping' : activeStep > 2 ? 'bg-emerald-500 border-emerald-500' : 'bg-white border-slate-300'
                }`} />
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">2. Agent Selection</h4>
                <p className="text-xs text-slate-500 mt-1">Route to matching specialized financial sub-agent</p>
              </div>

              {/* Step 3 */}
              <div className="relative pl-6">
                <div className={`absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-2 transition ${
                  activeStep === 3 ? 'bg-sbiBlue border-sbiBlue animate-ping' : activeStep > 3 ? 'bg-emerald-500 border-emerald-500' : 'bg-white border-slate-300'
                }`} />
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">3. Gemini API Context Call</h4>
                <p className="text-xs text-slate-500 mt-1">Inject database context into structured agent prompt</p>
              </div>

              {/* Step 4 */}
              <div className="relative pl-6">
                <div className={`absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-2 transition ${
                  activeStep === 4 ? 'bg-sbiBlue border-sbiBlue animate-ping' : activeStep > 4 ? 'bg-emerald-500 border-emerald-500' : 'bg-white border-slate-300'
                }`} />
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">4. Schema Parsing & Display</h4>
                <p className="text-xs text-slate-500 mt-1">Validate JSON schema and render custom interactive UI card</p>
              </div>
            </div>

            {/* Last Execution Details */}
            {lastOrchestration && (
              <div className="mt-6 pt-5 border-t border-slate-100 text-xs space-y-2">
                <p className="font-semibold text-slate-800">Last Orchestration Execution:</p>
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/50 space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-semibold">INTENT:</span>
                    <span className="font-bold text-slate-700">{lastOrchestration.intent}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-semibold">ROUTED AGENT:</span>
                    <span className="font-bold text-sbiBlue">{lastOrchestration.agent}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-6">
            <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Orchestrator prompts</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {aiPrompts.map((prompt) => (
                <button 
                  key={prompt}
                  onClick={() => handlePromptClick(prompt)}
                  disabled={isLoading}
                  className="w-full text-left rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 font-medium"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </div>
  )
}

export default AssistantPage
