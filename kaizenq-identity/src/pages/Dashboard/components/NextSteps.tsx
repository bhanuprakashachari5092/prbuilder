import React from 'react'
import { Check, ChevronRight } from 'lucide-react'
import { cn } from '../../../lib/utils.ts'
import type { DashboardTab } from '../types.ts'

export interface NextStep {
  title: string
  done: boolean
  tab: DashboardTab
}

export interface NextStepsProps {
  steps: NextStep[]
  onSelectTab: (tab: DashboardTab) => void
}

export const NextSteps: React.FC<NextStepsProps> = ({ steps, onSelectTab }) => {
  const done = steps.filter((s) => s.done).length
  return (
    <section className="rounded-2xl bg-white p-5 ring-1 ring-[#E2E8F0]">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-base font-bold tracking-tight">Getting ready</h2>
        <span className="text-sm text-[#475569]">
          {done} of {steps.length} done
        </span>
      </div>
      <div className="mt-4 h-2 rounded-full bg-[#E8EEF8] overflow-hidden">
        <div
          className="h-full rounded-full bg-[#2563EB] origin-left transition-transform duration-500"
          style={{ transform: `scaleX(${done / steps.length})` }}
        />
      </div>
      <ul className="mt-4 -mx-3">
        {steps.map((step) => (
          <li key={step.title}>
            <button
              onClick={() => onSelectTab(step.tab)}
              className="w-full min-h-10 px-3 flex items-center gap-3 rounded-xl text-left text-sm cursor-pointer hover:bg-[#F1F5FC] transition-colors"
            >
              <span
                className={cn(
                  'grid place-items-center w-6 h-6 shrink-0 rounded-full',
                  step.done ? 'bg-emerald-700 text-white' : 'border-2 border-[#94A3B8]',
                )}
              >
                {step.done && <Check className="w-3.5 h-3.5 stroke-3" />}
              </span>
              <span className={cn('flex-1', step.done ? 'text-[#64748B]' : 'font-medium')}>
                {step.title}
                {step.done && <span className="sr-only"> (done)</span>}
              </span>
              <ChevronRight className="w-5 h-5 shrink-0 text-[#94A3B8]" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default NextSteps
