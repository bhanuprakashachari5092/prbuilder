import React, { useEffect, useRef } from 'react'
import { MONOGRAM_HEIGHT, MONOGRAM_PATHS, MONOGRAM_WIDTH } from './monogramPaths.ts'

/** When the last paper has landed, in milliseconds. */
export const PAPERS_LANDED = 2900

interface PaperLogoProps {
  /** Height of the finished logo in pixels. */
  logoHeight: number
  className?: string
}

interface Piece {
  /** Place in the logo, measured from its centre. */
  x: number
  y: number
  size: number
  sprite: number
  /** Flight: a tilted circle around the middle of the screen. */
  angle: number
  speed: number
  radius: number
  height: number
  spin: number
  flip: number
  turned: number
  leaves: number
}

/** Logo units per paper. The strokes are 27 units wide, so each is two papers across. */
const CELL = 13.5
const LANDING = 1150
const INKS = ['#2563EB', '#14214F', '#0EA5E9', '#7C3AED']

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const clamp = (t: number) => Math.min(1, Math.max(0, t))

/** Splits the logo into cells. Edge cells give smaller papers centred on their ink, which keeps the outline clean. */
function logoCells() {
  const canvas = document.createElement('canvas')
  canvas.width = MONOGRAM_WIDTH
  canvas.height = MONOGRAM_HEIGHT
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []
  for (const path of MONOGRAM_PATHS) ctx.fill(new Path2D(path))
  const pixels = ctx.getImageData(0, 0, MONOGRAM_WIDTH, MONOGRAM_HEIGHT).data

  const cells: { x: number; y: number; size: number }[] = []
  for (let top = 10; top < MONOGRAM_HEIGHT; top += CELL) {
    for (let left = 7; left < MONOGRAM_WIDTH; left += CELL) {
      let ink = 0
      let sumX = 0
      let sumY = 0
      for (let y = Math.floor(top); y < Math.min(MONOGRAM_HEIGHT, top + CELL); y++) {
        for (let x = Math.floor(left); x < Math.min(MONOGRAM_WIDTH, left + CELL); x++) {
          if (pixels[(y * MONOGRAM_WIDTH + x) * 4 + 3] < 128) continue
          ink++
          sumX += x
          sumY += y
        }
      }
      const share = ink / (CELL * CELL)
      if (share < 0.12) continue
      cells.push({
        x: sumX / ink - MONOGRAM_WIDTH / 2,
        y: sumY / ink - MONOGRAM_HEIGHT / 2,
        size: CELL * Math.min(1, Math.sqrt(share)) * 0.95,
      })
    }
  }
  return cells
}

/** Small resume and portfolio pages, drawn once and then stamped for every paper. */
function makeSprites(): HTMLCanvasElement[] {
  const page = (draw: (ctx: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement('canvas')
    canvas.width = 72
    canvas.height = 96
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, 72, 96)
      draw(ctx)
    }
    return canvas
  }
  const resumes = INKS.map((ink) =>
    page((ctx) => {
      ctx.fillStyle = ink
      ctx.fillRect(9, 10, 36, 11)
      ctx.fillStyle = '#B6C3D6'
      ;[54, 46, 54, 50, 32].forEach((width, i) => ctx.fillRect(9, 32 + i * 12, width, 5))
    }),
  )
  const portfolios = INKS.map((ink) =>
    page((ctx) => {
      ctx.fillStyle = '#CBD5E1'
      ctx.fillRect(0, 0, 72, 12)
      ctx.fillStyle = ink
      ctx.fillRect(8, 20, 56, 36)
      ctx.fillStyle = '#B6C3D6'
      ctx.fillRect(8, 64, 25, 22)
      ctx.fillRect(39, 64, 25, 22)
    }),
  )
  return [...resumes, ...portfolios]
}

/** Resume and portfolio papers circle in the air, then land one by one to build the PR Builder logo. */
export const PaperLogo: React.FC<PaperLogoProps> = ({ logoHeight, className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const sprites = makeSprites()
    const unit = logoHeight / MONOGRAM_HEIGHT
    const lastLeaves = PAPERS_LANDED - LANDING
    const pieces: Piece[] = logoCells().map((cell) => ({
      x: cell.x * unit,
      y: cell.y * unit,
      size: cell.size * unit,
      // One in three is a portfolio page
      sprite: Math.floor(Math.random() * INKS.length) + (Math.random() < 0.33 ? INKS.length : 0),
      angle: Math.random() * Math.PI * 2,
      speed: 1.9 + Math.random() * 0.9,
      radius: 0.45 + Math.random() * 0.75,
      height: (Math.random() - 0.5) * 0.75,
      spin: (Math.random() - 0.5) * 3,
      flip: 1.5 + Math.random() * 2,
      // Every paper starts at its own turn, so fronts and backs are mixed
      turned: Math.random() * Math.PI * 2,
      // The logo fills in from left to right
      leaves: lastLeaves * (0.42 + 0.4 * (cell.x / MONOGRAM_WIDTH + 0.5) + Math.random() * 0.18),
    }))

    let width = 0
    let height = 0
    let ratio = 1
    const measure = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
    }

    const draw = (elapsed: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const reachX = Math.min(width * 0.46, 520)
      const reachY = height * 0.42
      const flying = Math.min(34, Math.max(22, width / 34))
      const seconds = elapsed / 1000
      // Papers sweep in from outside the screen
      const arrive = 1 + 1.6 * (1 - clamp(elapsed / 900)) ** 3

      // The far half of the circle first, so near papers pass in front
      for (const near of [false, true]) {
        for (const p of pieces) {
          const turn = p.angle + p.speed * seconds
          const depth = Math.sin(turn)
          if (depth > 0 !== near) continue
          const land = easeInOut(clamp((elapsed - p.leaves) / LANDING))
          const air = 1 - land
          const x = Math.cos(turn) * p.radius * reachX * arrive * air + p.x * land
          const y = (depth * 0.32 * p.radius + p.height) * reachY * arrive * air + p.y * land
          const w = flying * (0.78 + depth * 0.3) * air + p.size * land
          const h = w * (1 + 0.33 * air)
          const spin = (p.angle + p.spin * seconds) * air
          const flip = land === 1 ? 1 : Math.cos((p.turned + p.flip * seconds) * air)
          const cos = Math.cos(spin) * ratio
          const sin = Math.sin(spin) * ratio
          ctx.setTransform(cos * flip, sin * flip, -sin, cos, (width / 2 + x) * ratio, (height / 2 + y) * ratio)
          ctx.globalAlpha = 1 - air * (1 - depth) * 0.25
          if (flip < 0) {
            ctx.fillStyle = '#BFD4FF'
            ctx.fillRect(-w / 2, -h / 2, w, h)
          } else {
            ctx.drawImage(sprites[p.sprite], -w / 2, -h / 2, w, h)
          }
        }
      }
      ctx.globalAlpha = 1
    }

    measure()
    window.addEventListener('resize', measure)
    const started = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const elapsed = Math.max(0, now - started)
      draw(elapsed)
      if (elapsed < PAPERS_LANDED + 600) frame = requestAnimationFrame(tick)
    })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
    }
  }, [logoHeight])

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />
}

export default PaperLogo
