import { useMemo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import NotificationTimeline from '../components/NotificationTimeline'
import { notificationItems } from '../services/mockData'
import { useAuth } from '../contexts/AuthContext'
import { dataService } from '../services/apiService'

const NotificationsPage = () => {
  const { token } = useAuth()
  const [notifs, setNotifs] = useState<any[]>(notificationItems)
  const [filter, setFilter] = useState('All')
  const [readIds, setReadIds] = useState<string[]>(['1'])

  useEffect(() => {
    if (!token) return

    const loadNotifications = async () => {
      try {
        const data = await dataService.getNotifications(token)
        if (data && data.length > 0) {
          const mapped = data.map((n: any) => ({
            title: n.title,
            badge: n.badge,
            time: n.time,
            detail: n.detail
          }))
          setNotifs(mapped)
        }
      } catch (error) {
        console.error('Failed to load notifications:', error)
      }
    }

    loadNotifications()
  }, [token])

  const filtered = useMemo(() => {
    if (filter === 'All') return notifs
    return notifs.filter((item) => item.badge === filter)
  }, [filter, notifs])

  const toggleRead = (title: string) => {
    setReadIds((current) => (current.includes(title) ? current.filter((id) => id !== title) : [...current, title]))
  }

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-2xl p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Notifications</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">All system alerts</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              Review important updates from your account, AI assistant, and loan recommendations, with priority-based filtering.
            </p>
          </div>
          <button className="rounded-3xl bg-sbiBlue px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
            Mark all read
          </button>
        </div>
      </section>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-3">
            {['All', 'High', 'Medium', 'Low'].map((option) => (
              <button key={option} onClick={() => setFilter(option)} className={`rounded-full px-4 py-2 text-sm font-medium ${filter === option ? 'bg-sbiBlue text-white' : 'bg-slate-100 text-slate-700'}`}>
                {option}
              </button>
            ))}
          </div>
          <p className="text-sm text-slate-500">{filtered.length} results</p>
        </div>

        <div className="mt-6 space-y-4">
          {filtered.map((item, index) => {
            const isRead = readIds.includes(item.title)
            return (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }} key={item.title} onClick={() => toggleRead(item.title)} className={`cursor-pointer rounded-[1.5rem] border p-4 transition ${isRead ? 'border-slate-200 bg-slate-50' : 'border-sbiBlue/20 bg-white shadow-sm'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-base font-semibold text-slate-900">{item.title}</p>
                    <p className="mt-2 text-sm text-slate-600">{item.detail}</p>
                  </div>
                  <div className="text-right">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">{item.badge}</span>
                    <p className="mt-3 text-sm text-slate-500">{item.time}</p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      <NotificationTimeline items={notifs} />
    </div>
  )
}

export default NotificationsPage
