import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useReducedMotion } from '../../hooks/useReducedMotion.ts'
import { PaperLogo, PAPERS_LANDED } from './PaperLogo.tsx'
import { PRMonogramVector } from './PRLogo.tsx'

export interface LogoIntroProps {
  /** Callback fired when the intro has finished */
  onComplete: () => void
}

/** The finished logo rests for a moment, then moves up into the menu bar. */
const LEAVE_AT = PAPERS_LANDED + 900
const LEAVE_FOR = 600
const EASE = [0.65, 0, 0.35, 1] as const

/** Opening screen, once per visit: papers circle in the air and land as the PR Builder logo. */
export const LogoIntro: React.FC<LogoIntroProps> = ({ onComplete }) => {
  const reduced = useReducedMotion()
  const markRef = useRef<HTMLDivElement>(null)
  const [logoHeight] = useState(() => Math.round(Math.min(260, window.innerWidth * 0.52, window.innerHeight * 0.36)))
  const [landed, setLanded] = useState(false)
  const [leaveTo, setLeaveTo] = useState<{ x: number; y: number; scale: number } | null>(null)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    if (reduced) {
      onCompleteRef.current()
      return
    }
    const timers = [
      setTimeout(() => setLanded(true), PAPERS_LANDED - 150),
      setTimeout(() => {
        const from = markRef.current?.getBoundingClientRect()
        const to = document.querySelector('[data-menu-logo] svg')?.getBoundingClientRect()
        // Pages without the menu bar: the logo fades where it is
        setLeaveTo(
          from && to?.height
            ? {
                x: to.left + to.width / 2 - (from.left + from.width / 2),
                y: to.top + to.height / 2 - (from.top + from.height / 2),
                scale: to.height / from.height,
              }
            : { x: 0, y: 0, scale: 1 },
        )
      }, LEAVE_AT),
      setTimeout(() => onCompleteRef.current(), LEAVE_AT + LEAVE_FOR),
    ]
    return () => timers.forEach(clearTimeout)
  }, [reduced])

  if (reduced) return null

  const moves = leaveTo !== null && leaveTo.scale !== 1

  return (
    <div
      role="status"
      aria-label="Loading PR Builder"
      className="fixed inset-0 z-50 overflow-hidden select-none"
    >
      <motion.div
        animate={{ opacity: leaveTo ? 0 : 1 }}
        transition={{ duration: LEAVE_FOR / 1000, ease: 'easeInOut' }}
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,#2563EB_0%,#1E3A8A_48%,#14214F_100%)]"
      >
        <motion.div
          animate={{ opacity: landed ? 0 : 1 }}
          transition={{ duration: 0.45, delay: landed ? 0.25 : 0 }}
          className="absolute inset-0"
        >
          <PaperLogo logoHeight={logoHeight} className="block w-full h-full" />
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={landed ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.45, delay: 0.15, ease: 'easeOut' }}
          className="absolute inset-x-0 text-center text-3xl sm:text-4xl font-bold tracking-tight text-white"
          style={{ top: `calc(50% + ${logoHeight / 2 + 28}px)` }}
        >
          PR <span className="text-[#BFD4FF]">Builder</span>
        </motion.p>
      </motion.div>

      <motion.div
        ref={markRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: landed && (!leaveTo || moves) ? 1 : 0, ...leaveTo }}
        transition={leaveTo ? { duration: LEAVE_FOR / 1000, ease: EASE } : { duration: 0.45 }}
        className="absolute inset-0 m-auto"
        style={{ height: logoHeight, width: (logoHeight * 328) / 316 }}
      >
        <PRMonogramVector />
      </motion.div>
    </div>
  )
}

export default LogoIntro
