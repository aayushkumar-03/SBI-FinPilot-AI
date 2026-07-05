import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { profileData } from '../services/mockData'
import { useAuth } from '../contexts/AuthContext'
import { profileService, dataService } from '../services/apiService'

const ProfilePage = () => {
  const { token } = useAuth()
  const [name, setName] = useState(profileData.name)
  const [email, setEmail] = useState(profileData.email)
  const [income, setIncome] = useState(profileData.income)
  const [occupation, setOccupation] = useState(profileData.occupation)
  const [riskProfile, setRiskProfile] = useState(profileData.riskProfile)
  const [language, setLanguage] = useState('English')
  const [theme, setTheme] = useState('System')
  const [goals, setGoals] = useState<any[]>(profileData.goals)

  useEffect(() => {
    if (!token) return

    const loadProfile = async () => {
      try {
        const user = await profileService.getProfile(token)
        setName(user.name)
        setEmail(user.email)
        if (user.income) setIncome(user.income)
        if (user.occupation) setOccupation(user.occupation)
        if (user.risk_profile) setRiskProfile(user.risk_profile)

        const userGoals = await dataService.getGoals(token)
        if (userGoals && userGoals.length > 0) {
          setGoals(userGoals)
        }
      } catch (error) {
        console.error('Failed to load profile details:', error)
      }
    }

    loadProfile()
  }, [token])

  const completion = useMemo(() => {
    if (goals.length === 0) return 0
    return Math.round((goals.reduce((sum, goal) => sum + goal.progress, 0) / (goals.length * 100)) * 100)
  }, [goals])

  const handleSave = async () => {
    if (!token) return
    try {
      await profileService.updateProfile(token, {
        name,
        email,
        income,
        occupation,
        risk_profile: riskProfile
      })
      alert('Profile saved successfully!')
    } catch (error) {
      console.error('Failed to update profile:', error)
      alert('Could not update profile.')
    }
  }

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-2xl p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Profile</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Personal details</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              Keep your profile current so FinPilot can tailor recommendations and alerts accurately.
            </p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-5 text-slate-700 shadow-sm">
            <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Goal completion</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">{completion}%</p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-slate-900">Account settings</h2>
          <div className="mt-6 space-y-6">
            <div>
              <label className="text-sm font-medium text-slate-700">Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10" />
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-slate-700">Income</label>
                <input value={income} onChange={(e) => setIncome(e.target.value)} className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10" />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Occupation</label>
                <input value={occupation} onChange={(e) => setOccupation(e.target.value)} className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10" />
              </div>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-slate-700">Risk profile</label>
                <select value={riskProfile} onChange={(e) => setRiskProfile(e.target.value)} className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10">
                  <option>Conservative</option>
                  <option>Moderate</option>
                  <option>Aggressive</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Language</label>
                <select value={language} onChange={(e) => setLanguage(e.target.value)} className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10">
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Kannada</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Theme</label>
              <select value={theme} onChange={(e) => setTheme(e.target.value)} className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10">
                <option>System</option>
                <option>Light</option>
                <option>Dark</option>
              </select>
            </div>
            <button 
              onClick={handleSave}
              className="rounded-3xl bg-sbiBlue px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Save changes
            </button>
          </div>
        </motion.div>

        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-slate-900">Goals</h2>
            <div className="mt-5 space-y-4">
              {goals.map((goal) => (
                <div key={goal.title} className="space-y-3 rounded-3xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-900">{goal.title}</p>
                    <p className="text-sm text-slate-600">{goal.progress}%</p>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-sbiBlue" style={{ width: `${goal.progress}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-slate-900">Preferences</h2>
            <div className="mt-5 space-y-3 text-sm text-slate-600">
              {profileData.preferences.map((preference) => (
                <div key={preference} className="rounded-2xl bg-slate-50 px-4 py-3">
                  {preference}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
