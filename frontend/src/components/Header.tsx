import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Moon, Sun, Search, Menu, ChevronDown, User, Settings, LogOut } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

interface HeaderProps {
  onMenuToggle?: () => void
}

const Header = ({ onMenuToggle }: HeaderProps) => {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)
  })
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [darkMode])

  // Click outside to close dropdown
  useEffect(() => {
    if (!dropdownOpen) return
    const closeDropdown = () => setDropdownOpen(false)
    window.addEventListener('click', closeDropdown)
    return () => window.removeEventListener('click', closeDropdown)
  }, [dropdownOpen])

  const handleLogout = async () => {
    await logout()
    navigate('/sign-in')
  }

  const name = user?.displayName || user?.email || 'SBI Customer'

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/40 bg-white/75 backdrop-blur-md dark:bg-slate-950/75 dark:border-slate-800/40 shadow-xs transition-colors duration-305">
      <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-4 px-4 py-2.5 xl:px-8 relative">
        
        {/* Left Side: Hamburger & Logo */}
        <div className="flex items-center gap-3">
          {onMenuToggle && (
            <button
              onClick={onMenuToggle}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-800/80 dark:bg-slate-900 dark:text-slate-350 lg:hidden focus:outline-none"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
          )}
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-xs dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800">
            <svg viewBox="0 0 100 100" className="h-5.5 w-5.5 text-sbiBlue fill-current">
              <circle cx="50" cy="50" r="45" />
              <circle cx="50" cy="50" r="16" fill="white" />
              <rect x="45" y="50" width="10" height="45" fill="white" />
            </svg>
          </div>
          <div>
            <p className="text-[9px] uppercase font-bold tracking-[0.2em] text-slate-400 dark:text-slate-500 leading-none">State Bank of India</p>
            <h1 className="mt-0.5 text-base font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-1 leading-none">
              FinPilot <span className="rounded bg-sbiBlue/10 px-1 py-0.5 text-[8px] font-black uppercase tracking-wide text-sbiBlue dark:bg-sbiBlue/20 dark:text-sbiBlue">AI</span>
            </h1>
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex flex-1 items-center justify-between gap-4 md:justify-end">
          {/* Compact Search Bar with Shortcut Indicator */}
          <div className="relative flex-1 max-w-[200px] hidden sm:block transition-all duration-300 focus-within:max-w-[240px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-3.5 w-3.5" />
            <input
              placeholder="Search..."
              className="w-full text-xs py-[7px] pl-9 pr-9 rounded-xl bg-slate-50/70 border border-slate-200/50 outline-none transition focus:border-sbiBlue focus:ring-1 focus:ring-sbiBlue/20 focus:bg-white dark:bg-slate-900/40 dark:border-slate-800/50 dark:text-white dark:focus:bg-slate-900"
            />
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] font-bold text-slate-400 bg-slate-200/50 dark:bg-slate-800/80 px-1.5 py-0.5 rounded">
              ⌘K
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Dark Mode Toggle */}
            <button 
              onClick={() => setDarkMode((prev) => !prev)} 
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-800/80 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5 text-indigo-500" />}
            </button>

            {/* Notification Bell with Pulsing Unread Badge */}
            <button 
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-800/80 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="View notifications"
            >
              <Bell className="h-4.5 w-4.5" />
              <span className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            </button>
          </div>

          {/* User Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation()
                setDropdownOpen(!dropdownOpen)
              }}
              className="flex items-center gap-2.5 cursor-pointer select-none rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-slate-100/80 px-2.5 py-1.5 dark:border-slate-800/80 dark:bg-slate-900/50 dark:hover:bg-slate-800 transition focus:outline-none"
            >
              <div className="h-6 w-6 rounded-lg bg-gradient-to-tr from-sbiBlue to-blue-600 text-white font-bold text-[10px] flex items-center justify-center shadow-xs">
                {name.charAt(0).toUpperCase()}
              </div>
              <span className="hidden md:inline font-semibold text-xs text-slate-700 dark:text-slate-200 max-w-[90px] truncate">
                {name}
              </span>
              <ChevronDown className={`h-3 w-3 text-slate-400 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-slate-200/80 bg-white p-1.5 shadow-lg dark:border-slate-800/80 dark:bg-slate-950 z-50"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-3 py-2 text-xs border-b border-slate-100 dark:border-slate-800/60 mb-1">
                    <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{name}</p>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{user?.email || 'customer@sbi.co.in'}</p>
                  </div>
                  
                  <button
                    onClick={() => {
                      setDropdownOpen(false)
                      navigate('/profile')
                    }}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900/60 transition"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    My Profile
                  </button>

                  <button
                    onClick={() => {
                      setDropdownOpen(false)
                      navigate('/settings')
                    }}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900/60 transition"
                  >
                    <Settings className="h-4 w-4 text-slate-400" />
                    Settings
                  </button>

                  <div className="h-px bg-slate-100 dark:bg-slate-800/60 my-1" />

                  <button
                    onClick={() => {
                      setDropdownOpen(false)
                      handleLogout()
                    }}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-bold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 transition"
                  >
                    <LogOut className="h-4 w-4 text-red-400 dark:text-red-400" />
                    Sign Out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
