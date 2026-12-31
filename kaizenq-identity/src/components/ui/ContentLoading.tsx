import React from 'react'
import { cn } from '../../lib/utils.ts'
import { FlyingPapers } from '../brand/FlyingPapers.tsx'

/** Stands in for part of a page while its content is being fetched. */
export const ContentLoading: React.FC<{ label: string; className?: string }> = ({ label, className }) => (
  <div
    role="status"
    className={cn('grid place-items-center content-center gap-5 min-h-72 rounded-2xl bg-[#E6EFFF] p-6', className)}
  >
    <FlyingPapers className="paper-loader-sm" />
    <p className="text-sm font-medium text-[#334155]">{label}</p>
  </div>
)

export default ContentLoading
