import React, { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useReducedMotion } from '../../hooks/useReducedMotion.ts'
import { PRLogo } from './PRLogo.tsx'
import { FlyingPapers } from './FlyingPapers.tsx'
import { ArrowRight } from 'lucide-react'

export interface LogoIntroProps {
  /** Callback fired when the intro finishes or is skipped */
  onComplete: () => void
  /** Control flag to force enable/disable */
  enabled?: boolean
}

/** How long the opening screen stays, in milliseconds. */
const SHOW_FOR = 3000

/** Opening screen, once per visit: small papers chase each other round a circle. */
export const LogoIntro: React.FC<LogoIntroProps> = ({ onComplete, enabled = true }) => {
  const shouldReduceMotion = useReducedMotion()
  const [exiting, setExiting] = useState(false)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  const handleFinish = useCallback(() => {
    setExiting(true)
    setTimeout(() => {
      onCompleteRef.current()
    }, 300)
  }, [])

  useEffect(() => {
    if (!enabled || shouldReduceMotion) {
      onCompleteRef.current()
      return
    }

    // Keyboard shortcut to skip immediately (Escape or Enter)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        handleFinish()
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    const timer = setTimeout(() => {
      handleFinish()
    }, SHOW_FOR)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      clearTimeout(timer)
    }
  }, [enabled, shouldReduceMotion, handleFinish])

  if (!enabled || shouldReduceMotion) {
    return null
  }

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="pr-intro-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.99 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#DCE9FF] text-[#111827] select-none overflow-hidden"
          style={{ willChange: 'opacity, transform' }}
        >
          {/* Skip Button */}
          <button
            onClick={handleFinish}
            className="absolute top-6 right-6 z-30 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-sm text-[#475569] hover:text-[#111827] transition-all cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            aria-label="Skip the opening animation"
          >
            <span>Skip</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <PRLogo size="lg" />
          <FlyingPapers className="my-6 sm:my-8" />
          <div className="w-44 h-1.5 bg-white rounded-full overflow-hidden" role="status" aria-label="Loading PR Builder">
            <div
              className="loading-fill h-full w-full origin-left bg-[#2563EB] rounded-full"
              style={{ animationDuration: `${SHOW_FOR}ms` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default LogoIntro
