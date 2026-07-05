import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  LayoutDashboard,
  Wallet,
  Receipt,
  ArrowLeftRight,
  PieChart,
  TrendingUp,
  Sparkles,
  Banknote,
  ShieldCheck,
  Map,
  Gift,
  Target,
  Bell,
  User,
  Settings,
  LogOut,
  X
} from 'lucide-react'

const groups = [
  {
    title: 'Main',
    links: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Accounts', path: '/accounts', icon: Wallet },
      { label: 'Transactions', path: '/transactions', icon: Receipt },
      { label: 'Payments', path: '/payments', icon: ArrowLeftRight },
      { label: 'Spending', path: '/spending', icon: PieChart },
      { label: 'Insights', path: '/insights', icon: TrendingUp },
    ]
  },
  {
    title: 'AI Services',
    links: [
      { label: 'AI Assistant', path: '/assistant', icon: Sparkles },
      { label: 'Loan Advisor', path: '/loan-advisor', icon: Banknote },
      { label: 'Financial Health', path: '/health', icon: ShieldCheck },
      { label: 'Financial Journey', path: '/journey', icon: Map },
      { label: 'Recommendations', path: '/recommendations', icon: Gift },
    ]
  },
  {
    title: 'Planning',
    links: [
      { label: 'Goals', path: '/goals', icon: Target },
      { label: 'Notifications', path: '/notifications', icon: Bell },
    ]
  },
  {
    title: 'Account',
    links: [
      { label: 'Profile', path: '/profile', icon: User },
      { label: 'Settings', path: '/settings', icon: Settings },
    ]
  }
]

interface SidebarProps {
  onClose?: () => void
}

const Sidebar = ({ onClose }: SidebarProps) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const name = user?.displayName || user?.email || 'Aarav Mehta'

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/sign-in')
      if (onClose) onClose()
    } catch (error) {
      console.error('Failed to log out:', error)
    }
  }

  return (
    <nav className="glass-card rounded-2xl p-4 shadow-sm flex flex-col justify-between h-full w-full select-none">
      {/* Scrollable Navigation section */}
      <div className="flex-1 overflow-y-auto no-scrollbar pr-0.5 space-y-4">
        {onClose && (
          <div className="flex justify-between items-center mb-2 lg:hidden">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Menu</span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <div className="space-y-[14px]">
          {groups.map((group, groupIdx) => (
            <div key={group.title} className="space-y-1.5">
              <p className="px-3 text-[10px] uppercase font-bold tracking-[0.15em] text-slate-400 dark:text-slate-500">
                {group.title}
              </p>
              <div className="space-y-[3px]">
                {group.links.map(({ label, path, icon: Icon }) => (
                  <NavLink
                    key={path}
                    to={path}
                    onClick={() => {
                      if (onClose) onClose()
                    }}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-xl py-[8.5px] px-[12px] text-[13px] font-semibold tracking-wide transition-all duration-200 hover:translate-x-1 ${
                        isActive
                           ? 'text-white shadow-md shadow-blue-500/15 hover:scale-[1.02]'
                           : 'text-slate-500 hover:bg-[#F5F7FA] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900/60 dark:hover:text-white'
                      }`
                    }
                    style={({ isActive }) =>
                      isActive
                        ? { background: 'linear-gradient(135deg, #0A5CFF, #2E7BFF)' }
                        : undefined
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon 
                          size={20} 
                          className={`flex-shrink-0 transition-all duration-200 ${
                            isActive 
                              ? 'text-white' 
                              : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-200 group-hover:brightness-110'
                          }`} 
                        />
                        <span>{label}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
              {groupIdx < groups.length - 1 && (
                <div className="my-2.5 border-t border-slate-250/50 dark:border-slate-800/40" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Pinned Premium Profile Card at the bottom */}
      <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800/60 space-y-2">
        <div className="flex items-center justify-between p-3 bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-slate-900/50 dark:to-slate-900/20 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl shadow-sm relative overflow-hidden group">
          {/* Ambient Glow */}
          <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition duration-300 pointer-events-none" />
          
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-[#0A5CFF] to-[#2E7BFF] text-white font-bold text-sm shadow-md">
              {name.charAt(0).toUpperCase()}
              <span className="absolute -bottom-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-sbiGold text-[9px] text-slate-950 font-black border border-white dark:border-slate-900 shadow-xs">
                ★
              </span>
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-200 leading-normal">{name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[9px] font-extrabold text-amber-600 dark:text-amber-500 uppercase tracking-wider leading-none">Gold</span>
                <span className="px-1 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-705 dark:text-emerald-400 text-[8px] font-black uppercase tracking-wide border border-emerald-100/50 dark:border-emerald-900/30">Index: 92</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Sign Out"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 transition duration-200 border border-transparent hover:border-red-100 dark:hover:border-red-900/30 shadow-sm"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Sidebar
