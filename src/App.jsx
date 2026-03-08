import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { StreamingProvider } from './context/StreamingContext'
import Navbar from './components/Navbar'

function App() {
  const location = useLocation()

  return (
    <StreamingProvider>
      <div className="min-h-screen bg-[#141414] text-white">
        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1 pt-14">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </StreamingProvider>
  )
}

export default App
