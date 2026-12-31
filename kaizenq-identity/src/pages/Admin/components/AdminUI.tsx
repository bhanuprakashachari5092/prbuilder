import React from 'react'
import { cn } from '../../../lib/utils.ts'

/* Small pieces every admin page is built from, so they all look alike. */

export const CARD = 'rounded-2xl border border-[#E2E8F0] bg-white'

export const TINTS = {
  blue: 'bg-[#EFF6FF] text-[#2563EB]',
  amber: 'bg-[#FFF6E5] text-[#B45309]',
  teal: 'bg-[#E6F7F5] text-[#0F766E]',
  violet: 'bg-[#F3EEFF] text-[#7C3AED]',
  navy: 'bg-[#E8ECF8] text-[#14214F]',
} as const

export type Tint = keyof typeof TINTS

/** One colour per thing being counted, the same on every chart. */
export const SERIES = {
  users: '#2563EB',
  resumes: '#D97706',
  portfolios: '#0D9488',
  downloads: '#7C3AED',
  muted: '#94A3B8',
} as const

export const CHART_AXIS = {
  tick: { fontSize: 12, fill: '#64748B' },
  tickLine: false,
  axisLine: { stroke: '#E2E8F0' },
} as const

export const CHART_TOOLTIP = {
  cursor: { fill: '#F1F5F9', stroke: '#CBD5E1' },
  contentStyle: {
    borderRadius: 12,
    border: '1px solid #E2E8F0',
    fontSize: 13,
    boxShadow: '0 8px 24px -8px rgba(20, 33, 79, 0.25)',
  },
  labelStyle: { fontWeight: 600, color: '#0F172A' },
  itemStyle: { color: '#334155' },
} as const

/** "2026-12-18" reads as "18 Dec", and "2026-12" as "Dec 2026". */
export function shortDate(value: unknown): string {
  const key = String(value)
  const isMonth = /^\d{4}-\d{2}$/.test(key)
  const date = new Date(isMonth ? `${key}-01T00:00:00` : `${key}T00:00:00`)
  if (Number.isNaN(date.getTime())) return key
  return date.toLocaleDateString('en-IN', isMonth ? { month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' })
}

export const rupees = (value: number) =>
  `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`

export const PageHeader: React.FC<{
  title: string
  subtitle?: React.ReactNode
  children?: React.ReactNode
}> = ({ title, subtitle, children }) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <h1 className="text-2xl font-bold tracking-tight text-[#14214F] sm:text-3xl">{title}</h1>
      {subtitle && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">{subtitle}</p>}
    </div>
    {children && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{children}</div>}
  </div>
)

export const StatCard: React.FC<{
  label: string
  value: React.ReactNode
  note?: React.ReactNode
  icon: React.ComponentType<{ className?: string }>
  tint?: Tint
  onClick?: () => void
}> = ({ label, value, note, icon: Icon, tint = 'blue', onClick }) => {
  const body = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#475569]">{label}</span>
        <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', TINTS[tint])}>
          <Icon className="size-[18px]" />
        </span>
      </span>
      <span className="mt-2 block text-2xl font-bold tracking-tight text-[#14214F] sm:text-3xl">{value}</span>
      {note && <span className="mt-1.5 block text-sm text-[#64748B]">{note}</span>}
    </>
  )
  const box = cn(CARD, 'block w-full p-4 text-left sm:p-5')
  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        box,
        'cursor-pointer transition-[translate,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#9DBCF9] hover:shadow-[0_12px_28px_-16px_rgba(37,99,235,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]',
      )}
    >
      {body}
    </button>
  ) : (
    <div className={box}>{body}</div>
  )
}

export const Panel: React.FC<{
  title: string
  subtitle?: React.ReactNode
  action?: React.ReactNode
  className?: string
  children: React.ReactNode
}> = ({ title, subtitle, action, className, children }) => (
  <section className={cn(CARD, 'min-w-0 p-4 sm:p-6', className)}>
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-[#14214F]">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-[#64748B]">{subtitle}</p>}
      </div>
      {action}
    </div>
    {children}
  </section>
)

/** A row of choices where exactly one is on. */
export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: ReadonlyArray<readonly [T, string]>
  onChange: (value: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-1">
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={cn(
            'cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
            value === id ? 'bg-white text-[#2563EB] shadow-sm' : 'text-[#475569] hover:text-[#14214F]',
          )}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

/** Splits all users by what they have made, as one bar with its numbers underneath. */
export const UserSplit: React.FC<{
  engagement: { usersWithBoth: number; usersResumesOnly: number; usersPortfoliosOnly: number; usersNeither: number }
}> = ({ engagement }) => {
  const parts = [
    { label: 'Resume and portfolio', value: engagement.usersWithBoth, color: SERIES.users },
    { label: 'Resume only', value: engagement.usersResumesOnly, color: SERIES.resumes },
    { label: 'Portfolio only', value: engagement.usersPortfoliosOnly, color: SERIES.portfolios },
    { label: 'Nothing yet', value: engagement.usersNeither, color: '#CBD5E1' },
  ]
  const total = parts.reduce((sum, p) => sum + p.value, 0)
  if (!total) return <p className="py-8 text-center text-sm text-[#64748B]">No users have signed up yet.</p>
  return (
    <>
      <div className="flex h-4 gap-0.5 overflow-hidden rounded-md" aria-hidden="true">
        {parts.map((p) => p.value > 0 && <span key={p.label} style={{ flexGrow: p.value, backgroundColor: p.color }} />)}
      </div>
      <ul className="mt-5 space-y-3">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2.5 text-sm">
            <span className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: p.color }} />
            <span className="text-[#475569]">{p.label}</span>
            <span className="ml-auto font-semibold tabular-nums text-[#14214F]">{p.value}</span>
            <span className="w-10 text-right tabular-nums text-[#64748B]">{Math.round((p.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </>
  )
}
