import React from 'react'

export interface ReadinessBarProps {
  /** 0 to 100 */
  percent: number
  /** What is still empty, in the person's words. */
  missing: string[]
  /** What needs correcting. */
  problems: string[]
}

/** How far along the resume or portfolio is, and what to fill in next. */
export const ReadinessBar: React.FC<ReadinessBarProps> = ({ percent, missing, problems }) => (
  <div className="px-4 py-3 border-b border-[#E2E8F0] text-[13px] text-[#475569]">
    <div className="flex items-center gap-3">
      <div className="h-1.5 w-24 shrink-0 rounded-full bg-[#DCE9FF] overflow-hidden">
        <div
          className="h-full rounded-full bg-[#2563EB] origin-left transition-transform duration-300"
          style={{ transform: `scaleX(${percent / 100})` }}
        />
      </div>
      <p className="min-w-0">
        <span className="font-semibold text-[#111827]">{percent}%</span>{' '}
        {missing.length > 0 ? `Still to add: ${missing.join(', ').toLowerCase()}` : 'All main sections are filled'}
      </p>
    </div>
    {problems.length > 0 && (
      <ul role="alert" className="mt-1.5 space-y-0.5 text-[#BE123C]">
        {problems.map((problem) => (
          <li key={problem}>{problem}</li>
        ))}
      </ul>
    )}
  </div>
)

export default ReadinessBar
