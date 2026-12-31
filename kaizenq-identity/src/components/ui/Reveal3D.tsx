import React from 'react'
import { motion } from 'motion/react'
import { useReducedMotion } from '../../hooks/useReducedMotion.ts'

export interface Reveal3DProps {
  children: React.ReactNode
  className?: string
  delay?: number
}

/** Swings content up into place, hinged at its bottom edge, the first time it scrolls into view. */
export const Reveal3D: React.FC<Reveal3DProps> = ({ children, className, delay = 0 }) => {
  const reduced = useReducedMotion()
  if (reduced) return <div className={className}>{children}</div>

  return (
    <motion.div
      className={className}
      style={{ transformOrigin: '50% 100%', transformPerspective: 1100 }}
      initial={{ opacity: 0, rotateX: -28, y: 56 }}
      whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

export default Reveal3D
