import React, { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion.ts'
import { cn } from '../../lib/utils.ts'

export interface PaperLine {
  text: string
  /** Height relative to the main line. */
  scale?: number
}

interface PaperWordsProps {
  /** Each phrase is a list of lines. The papers change from one phrase to the next. */
  phrases: PaperLine[][]
  /** The same phrases broken into shorter lines for narrow screens. */
  narrowPhrases?: PaperLine[][]
  className?: string
}

interface Spot {
  x: number
  y: number
  size: number
}

interface Paper {
  from: Spot
  to: Spot
  delay: number
  swing: number
  lift: number
  spin: number
  flips: number
  front: string
  /** How far the pointer has pushed this paper from its place, and how fast it is moving. */
  dx: number
  dy: number
  vx: number
  vy: number
  /** Turns the push sideways a little, so papers scatter instead of forming a neat ring. */
  veer: number
  /** How easily it is blown away. */
  give: number
}

/** Paper pieces per letter height: enough to read, few enough to see each piece. */
const PIECES = 26
const FONT = `800 ${PIECES}px Inter, sans-serif`
const LINE_GAP = 1.12
const FRONTS = ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#E8EFFF', '#D5E2FF']
const BACK = '#5B8DF7'
const FLIGHT = 1500
const STAGGER = 1100
const HOLD = 3200
/** Pointer push: a loose spring, so papers bounce a little when they return. */
const PULL = 130
const DRAG = 13
/** How long papers stay pushed after a finger lifts, so a quick tap is enough to see them scatter. */
const TOUCH_HOLD = 420

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/** Lays the lines out in the middle of the box and returns one spot for each paper needed. */
function layOut(lines: PaperLine[], width: number, height: number): Spot[] {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []
  ctx.font = FONT
  const measured = lines.map((l) => ({ ...l, scale: l.scale ?? 1, w: Math.ceil(ctx.measureText(l.text).width) + 2 }))
  const widest = Math.max(...measured.map((l) => l.w * l.scale))
  const total = measured.reduce((sum, l) => sum + l.scale * PIECES * LINE_GAP, 0)
  const unit = Math.min(width / widest, height / total)

  const spots: Spot[] = []
  let top = (height - total * unit) / 2
  for (const line of measured) {
    const rows = Math.ceil(PIECES * 1.3)
    canvas.width = line.w
    canvas.height = rows
    ctx.font = FONT
    ctx.textBaseline = 'alphabetic'
    ctx.fillText(line.text, 1, PIECES)
    const pixels = ctx.getImageData(0, 0, line.w, rows).data
    const cell = unit * line.scale
    const left = (width - line.w * cell) / 2
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < line.w; x++) {
        const ink = pixels[(y * line.w + x) * 4 + 3] / 255
        // Pieces on the edge of a letter are smaller, which keeps the outline smooth
        if (ink > 0.18) spots.push({ x: left + (x + 0.5) * cell, y: top + (y + 0.5) * cell, size: cell * 0.94 * Math.sqrt(ink) })
      }
    }
    top += line.scale * PIECES * LINE_GAP * unit
  }
  return spots.sort((a, b) => a.x - b.x)
}

/** Words made of small pieces of paper that fly up, turn over and settle as the next phrase. */
export const PaperWords: React.FC<PaperWordsProps> = ({ phrases, narrowPhrases, className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    let ratio = 1
    let layouts: Spot[][] = []
    let papers: Paper[] = []
    let phrase = 0
    let started = 0
    let frame = 0
    let timer = 0
    let visible = false
    let ready = false
    let disposed = false
    let pointer: { x: number; y: number } | null = null
    let settled = true
    let lastDraw = 0
    let release = 0

    const makePapers = (from: Spot[] | null, to: Spot[]) => {
      const count = Math.max(from?.length ?? 0, to.length)
      papers = Array.from({ length: count }, (_, i) => {
        // Both lists run left to right, so papers travel in groups instead of crossing the whole width.
        // When one phrase needs fewer papers, the extra ones land on top of others.
        const target = to[Math.floor((i * to.length) / count)]
        const start = from
          ? from[Math.floor((i * from.length) / count)]
          : { x: target.x + (Math.random() - 0.5) * width * 0.3, y: height + 20 + Math.random() * 60, size: target.size }
        return {
          from: start,
          to: target,
          delay: (start.x / width) * STAGGER * 0.75 + Math.random() * STAGGER * 0.25,
          swing: (Math.random() - 0.5) * height * 0.5,
          lift: height * (0.15 + Math.random() * 0.4),
          spin: (Math.random() - 0.5) * Math.PI * 3,
          flips: Math.random() < 0.5 ? 1 : 2,
          front: FRONTS[Math.floor(Math.random() * FRONTS.length)],
          dx: 0,
          dy: 0,
          vx: 0,
          vy: 0,
          veer: (Math.random() - 0.5) * 2.4,
          give: 0.2 + Math.random() * 0.85,
        }
      })
    }

    const draw = (elapsed: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const now = performance.now()
      const dt = Math.min(0.033, (now - lastDraw) / 1000)
      lastDraw = now
      const reach = Math.min(130, Math.max(56, height * 0.42))
      const pushing = pointer !== null || !settled
      settled = true
      for (const p of papers) {
        const t = Math.min(1, Math.max(0, (elapsed - p.delay) / FLIGHT))
        const e = easeInOut(t)
        const arc = Math.sin(Math.PI * e)
        const baseX = p.from.x + (p.to.x - p.from.x) * e + p.swing * arc
        const baseY = p.from.y + (p.to.y - p.from.y) * e - p.lift * arc
        let push = 0
        if (pushing) {
          let goalX = 0
          let goalY = 0
          if (pointer) {
            const awayX = baseX - pointer.x
            const awayY = baseY - pointer.y
            const gap = Math.hypot(awayX, awayY)
            if (gap < reach) {
              const force = (reach - gap) * p.give
              const heading = Math.atan2(awayY, awayX) + p.veer
              goalX = Math.cos(heading) * force
              goalY = Math.sin(heading) * force
            }
          }
          p.vx += (PULL * (goalX - p.dx) - DRAG * p.vx) * dt
          p.vy += (PULL * (goalY - p.dy) - DRAG * p.vy) * dt
          p.dx += p.vx * dt
          p.dy += p.vy * dt
          if (Math.abs(p.dx) + Math.abs(p.dy) + (Math.abs(p.vx) + Math.abs(p.vy)) * 0.05 > 0.3) settled = false
          else if (!pointer) p.dx = p.dy = p.vx = p.vy = 0
          push = Math.min(1, Math.hypot(p.dx, p.dy) / reach)
        }
        const x = (baseX + p.dx) * ratio
        const y = (baseY + p.dy) * ratio
        const size = (p.from.size + (p.to.size - p.from.size) * e) * (1 + arc * 1.1 + push * 0.9) * ratio
        // A pushed paper turns over once and tilts the way it was thrown
        const turn = Math.cos(e * Math.PI * 2 * p.flips + push * Math.PI * 2.2)
        const angle = p.spin * arc + push * p.veer * 2.5
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        ctx.setTransform(cos, sin, -sin * turn, cos * turn, x, y)
        ctx.fillStyle = turn < 0 ? BACK : p.front
        ctx.fillRect(-size / 2, -size / 2, size, size)
      }
    }

    const end = FLIGHT + STAGGER
    const next = () => {
      const from = layouts[phrase]
      phrase = (phrase + 1) % layouts.length
      makePapers(from, layouts[phrase])
      begin()
    }
    const tick = (now: number) => {
      const elapsed = now - started
      draw(elapsed)
      if (elapsed < end || pointer || !settled) {
        frame = requestAnimationFrame(tick)
        return
      }
      // Nothing is drawn while the words stand still
      frame = 0
      timer = window.setTimeout(next, Math.max(600, end + HOLD - elapsed))
    }
    const wake = () => {
      if (frame || !visible) return
      window.clearTimeout(timer)
      frame = requestAnimationFrame(tick)
    }
    const begin = () => {
      started = performance.now()
      frame = requestAnimationFrame(tick)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      window.clearTimeout(timer)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!ready || reduced || event.pointerType === 'touch') return
      pointer = { x: event.offsetX, y: event.offsetY }
      wake()
    }
    const onPointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') pointer = null
    }

    // Pointer events stop as soon as a finger starts scrolling, and a tap ends before the papers have moved.
    // Touch events carry on during a scroll, so the papers also react to a finger sliding past them.
    const onTouch = (event: TouchEvent) => {
      if (!ready || reduced || !visible) return
      const finger = event.touches[0]
      const box = canvas.getBoundingClientRect()
      const x = finger.clientX - box.left
      const y = finger.clientY - box.top
      if (x < 0 || y < 0 || x > box.width || y > box.height) {
        pointer = null
        return
      }
      window.clearTimeout(release)
      pointer = { x, y }
      wake()
    }
    const onTouchEnd = () => {
      window.clearTimeout(release)
      release = window.setTimeout(() => {
        pointer = null
      }, TOUCH_HOLD)
    }

    const measure = () => {
      const box = canvas.getBoundingClientRect()
      if (!box.width || (box.width === width && box.height === height)) return
      const first = !layouts.length
      width = box.width
      height = box.height
      ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      const source = width < 640 && narrowPhrases ? narrowPhrases : phrases
      layouts = source.map((lines) => layOut(lines, width, height))
      stop()
      if (reduced) {
        phrase = layouts.length - 1
        makePapers(layouts[phrase], layouts[phrase])
        draw(end)
      } else if (first) {
        makePapers(null, layouts[phrase])
        if (visible) begin()
      } else {
        makePapers(layouts[phrase], layouts[phrase])
        draw(end)
        if (visible) timer = window.setTimeout(next, HOLD)
      }
    }

    const resize = new ResizeObserver(() => ready && measure())
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting === visible) return
        visible = entry.isIntersecting
        if (!ready || reduced) return
        stop()
        // Coming back into view plays the current change from its start
        if (visible) begin()
      },
      { threshold: 0.35 },
    )
    canvas.addEventListener('pointerdown', onPointerMove)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerleave', onPointerLeave)
    canvas.addEventListener('pointercancel', onPointerLeave)
    window.addEventListener('touchstart', onTouch, { passive: true })
    window.addEventListener('touchmove', onTouch, { passive: true })
    window.addEventListener('touchend', onTouchEnd)
    window.addEventListener('touchcancel', onTouchEnd)
    resize.observe(canvas)
    seen.observe(canvas)

    const start = () => {
      if (disposed) return
      ready = true
      measure()
    }
    document.fonts.load(FONT).then(start, start)

    return () => {
      disposed = true
      stop()
      canvas.removeEventListener('pointerdown', onPointerMove)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('pointercancel', onPointerLeave)
      window.clearTimeout(release)
      window.removeEventListener('touchstart', onTouch)
      window.removeEventListener('touchmove', onTouch)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
      resize.disconnect()
      seen.disconnect()
    }
  }, [phrases, narrowPhrases, reduced])

  return <canvas ref={canvasRef} aria-hidden="true" className={cn('block w-full', className)} />
}

export default PaperWords
