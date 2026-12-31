import React, { useState } from 'react'
import { cn } from '../../lib/utils.ts'

/** Accent colour of each paper. Every third one is a small portfolio page, the rest are resumes. */
const PAPERS = ['#2563EB', '#14214F', '#0EA5E9', '#7C3AED', '#2563EB', '#14214F', '#0EA5E9', '#7C3AED', '#2563EB']

const Resume: React.FC<{ color: string }> = ({ color }) => (
  <span className="flex flex-col gap-[7%] w-[72%] aspect-[210/297] rounded-[3px] bg-white p-[9%] shadow-[0_4px_10px_rgba(20,33,79,0.22)]">
    <span className="h-[13%] w-[62%] rounded-full" style={{ backgroundColor: color }} />
    {['100%', '86%', '100%', '58%'].map((width, i) => (
      <span key={i} className="h-[6%] rounded-full bg-[#B6C3D6]" style={{ width }} />
    ))}
  </span>
)

const Portfolio: React.FC<{ color: string }> = ({ color }) => (
  <span className="flex flex-col w-full aspect-[4/3] overflow-hidden rounded-[4px] bg-white shadow-[0_4px_10px_rgba(20,33,79,0.22)]">
    <span className="h-[18%] bg-[#CBD5E1]" />
    <span className="flex-1 m-[8%] mb-[5%] rounded-[2px]" style={{ backgroundColor: color }} />
    <span className="flex gap-[6%] h-[20%] mx-[8%] mb-[8%]">
      <span className="flex-1 rounded-[1px] bg-[#B6C3D6]" />
      <span className="flex-1 rounded-[1px] bg-[#B6C3D6]" />
    </span>
  </span>
)

/**
 * Loading animation: small papers chase each other round a circle, turning over as they go.
 * Moved by CSS alone, so it stays smooth while the page is loading.
 */
export const FlyingPapers: React.FC<{ className?: string }> = ({ className }) => {
  // One loading screen often follows another. Starting from the clock keeps the circle turning without a jump.
  const [startAt] = useState(() => `${-(performance.now() % 2800)}ms`)
  return (
    <div aria-hidden="true" className={cn('paper-loader mx-auto', className)}>
      <div className="paper-orbit" style={{ animationDelay: startAt }}>
        {PAPERS.map((color, i) => {
          // The first paper leads at full size; the ones behind it get smaller and paler.
          const behind = i / (PAPERS.length - 1)
          return (
            <div key={i} className="paper-seat" style={{ transform: `rotate(${(i * -360) / PAPERS.length}deg)` }}>
              <div
                className="paper-place"
                style={{ opacity: 1 - behind * 0.7, transform: `scale(${1 - behind * 0.5})` }}
              >
                <div className="paper-flip" style={{ animationDelay: `${i * -0.27}s` }}>
                  {i % 3 === 1 ? <Portfolio color={color} /> : <Resume color={color} />}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default FlyingPapers
