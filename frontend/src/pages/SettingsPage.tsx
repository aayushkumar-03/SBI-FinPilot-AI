import { motion } from 'framer-motion'

const settingsSections = [
  {
    title: 'Notifications',
    description: 'Control proactive alerts for payments, insights, and fraud monitoring.',
    items: ['Bill reminders', 'Portfolio alerts', 'Fraud monitoring'],
  },
  {
    title: 'Security',
    description: 'Enable device approvals, passcode lock, and transaction confirmations.',
    items: ['Biometric sign-in', 'Session timeout', 'Transaction confirmation'],
  },
  {
    title: 'Privacy',
    description: 'Control how your financial data is shared with AI features and support.',
    items: ['Personalized insights', 'Data retention', 'Support access'],
  },
  {
    title: 'Theme',
    description: 'Choose how you want FinPilot to appear across your banking experience.',
    items: ['Light mode', 'Dark mode', 'System default'],
  },
]

const SettingsPage = () => {
  return (
    <div className="space-y-8">
      <section className="glass-card rounded-2xl p-8">
        <h2 className="text-2xl font-semibold text-slate-900">Settings</h2>
        <p className="mt-2 text-sm text-slate-500">Manage your account, notification preferences, security, and AI personalization.</p>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {settingsSections.map((section, index) => (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }} key={section.title} className="glass-card rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-slate-900">{section.title}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">{section.description}</p>
            <div className="mt-5 space-y-3">
              {section.items.map((item) => (
                <div key={item} className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">{item}</div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default SettingsPage
