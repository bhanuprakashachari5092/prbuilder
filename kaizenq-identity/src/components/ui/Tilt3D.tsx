import React from 'react'
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react'
import { useReducedMotion } from '../../hooks/useReducedMotion.ts'
import { cn } from '../../lib/utils.ts'

export interface Tilt3DProps {
  children: React.ReactNode
  className?: string
  /** Maximum tilt in degrees. */
  max?: number
}

/** Tilts its content towards the mouse in 3D, with a light that follows the pointer. */
export const Tilt3D: React.FC<Tilt3DProps> = ({ children, className, max = 7 }) => {
  const reduced = useReducedMotion()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const hover = useMotionValue(0)
  const spring = { stiffness: 220, damping: 22, mass: 0.2 }
  const x = useSpring(px, spring)
  const y = useSpring(py, spring)
  const glow = useSpring(hover, spring)
  const rotateX = useTransform(y, [0, 1], [max, -max])
  const rotateY = useTransform(x, [0, 1], [-max, max])
  const gx = useTransform(x, [0, 1], [0, 100])
  const gy = useTransform(y, [0, 1], [0, 100])
  const light = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, rgba(255,255,255,0.35), transparent 65%)`

  if (reduced) return <div className={cn('relative', className)}>{children}</div>

  return (
    <motion.div
      className={cn('relative', className)}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const rect = e.currentTarget.getBoundingClientRect()
        px.set((e.clientX - rect.left) / rect.width)
        py.set((e.clientY - rect.top) / rect.height)
        hover.set(1)
      }}
      onPointerLeave={() => {
        px.set(0.5)
        py.set(0.5)
        hover.set(0)
      }}
    >
      {children}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 rounded-3xl pointer-events-none"
        style={{ background: light, opacity: glow }}
      />
    </motion.div>
  )
}

export default Tilt3D
