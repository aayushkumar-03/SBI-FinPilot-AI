import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Header from './Header'
import Sidebar from './Sidebar'

const AppShell = ({ children }: { children: React.ReactNode }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Header onMenuToggle={() => setSidebarOpen(true)} />
      
      <div className="mx-auto flex max-w-screen-2xl gap-6 px-4 py-6 xl:px-8 relative">
        {/* Desktop Sidebar (Sticky, scrolls independently, w-[260px]) */}
        <aside className="hidden lg:block w-[260px] shrink-0">
          <div className="sticky top-24 h-[calc(100vh-120px)] overflow-y-auto no-scrollbar pb-4 pr-1">
            <Sidebar />
          </div>
        </aside>

        {/* Mobile Drawer Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
              />
              {/* Drawer Content */}
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="fixed bottom-0 left-0 top-0 z-50 w-[280px] bg-slate-50 dark:bg-slate-950 p-5 shadow-2xl lg:hidden flex flex-col h-full overflow-y-auto"
              >
                <Sidebar onClose={() => setSidebarOpen(false)} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <motion.main
          className="flex-1 min-w-0"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.35 }}
        >
          {children}
        </motion.main>
      </div>
    </div>
  )
}

export default AppShell
