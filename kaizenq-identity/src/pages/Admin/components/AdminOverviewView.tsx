import React, { useState, useEffect } from 'react'
import { Users, FileText, Globe, Download, ArrowRight, UserPlus } from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'
import { adminService, type AdminOverviewStats, type GrowthDataPoint } from '../../../services/adminService.ts'
import { paymentService } from '../../../services/paymentService.ts'
import { ContentLoading } from '../../../components/ui/ContentLoading.tsx'
import type { AdminTab } from '../types.ts'
import {
  CHART_AXIS,
  CHART_TOOLTIP,
  PageHeader,
  Panel,
  SERIES,
  StatCard,
  TINTS,
  UserSplit,
  rupees,
  shortDate,
  type Tint,
} from './AdminUI.tsx'

interface AdminOverviewViewProps {
  stats: AdminOverviewStats | null
  adminName: string
  onSelectTab: (tab: AdminTab) => void
  onRefresh: () => void
}

const weekNote = (now: number, before: number) => `${now} this week, ${before} the week before`

function timeAgo(timestamp: string): string {
  const minutes = Math.round((Date.now() - new Date(timestamp).getTime()) / 60000)
  if (Number.isNaN(minutes)) return ''
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)} hr ago`
  const days = Math.round(minutes / (60 * 24))
  return days === 1 ? 'yesterday' : `${days} days ago`
}

const ACTIVITY_LOOK: Record<string, { icon: typeof Users; tint: Tint }> = {
  signup: { icon: UserPlus, tint: 'blue' },
  resume_create: { icon: FileText, tint: 'amber' },
  portfolio_create: { icon: Globe, tint: 'teal' },
  download: { icon: Download, tint: 'violet' },
}

export const AdminOverviewView: React.FC<AdminOverviewViewProps> = ({ stats, adminName, onSelectTab, onRefresh }) => {
  const [chartData, setChartData] = useState<GrowthDataPoint[]>([])

  useEffect(() => {
    let isCurrent = true
    adminService.getGrowthAnalytics(14).then((res) => {
      if (isCurrent && res.data) setChartData(res.data)
    })
    return () => {
      isCurrent = false
    }
  }, [stats])

  useEffect(() => paymentService.subscribeToRevenueUpdates(() => onRefresh()), [onRefresh])

  if (!stats) return <ContentLoading label="Loading your dashboard" className="min-h-[60vh]" />

  const revenue = stats.revenue
  const totalRupees = revenue?.totalRupees ?? 0
  const paidOrders = revenue?.paidOrdersCount ?? 0
  const firstName = adminName.trim().split(/\s+/)[0]

  return (
    <div className="space-y-6">
      <PageHeader
        title={firstName ? `Hello, ${firstName}` : 'Overview'}
        subtitle="How PR Builder is doing today."
      />

      {/* Money */}
      <section
        aria-label="Money earned"
        className="grid gap-6 rounded-3xl bg-[linear-gradient(120deg,#14214F,#2563EB)] p-5 text-white sm:p-8 lg:grid-cols-[1fr_1.4fr] lg:items-center"
      >
        <div>
          <p className="text-sm font-medium text-[#D5DEF5]">Total earned</p>
          <p className="mt-1 text-4xl font-bold tracking-tight sm:text-5xl">{rupees(totalRupees)}</p>
          <button
            type="button"
            onClick={() => onSelectTab('payments')}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#14214F] transition-colors hover:bg-[#EAF1FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            See payments <ArrowRight className="size-4" />
          </button>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 lg:border-l lg:border-white/20 lg:pl-8">
          {[
            ['Today', rupees(revenue?.todayRupees ?? 0)],
            ['Paid orders', paidOrders],
            ['Average order', rupees(paidOrders ? Math.round(totalRupees / paidOrders) : 0)],
            ['Not paid yet', revenue?.pendingCount ?? 0],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-[#D5DEF5]">{label}</dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Main counts */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Users"
          value={stats.users.total}
          note={weekNote(stats.users.last7Days, stats.users.prev7Days)}
          icon={Users}
          tint="blue"
          onClick={() => onSelectTab('users')}
        />
        <StatCard
          label="Resumes"
          value={stats.resumes.total}
          note={weekNote(stats.resumes.last7Days, stats.resumes.prev7Days)}
          icon={FileText}
          tint="amber"
          onClick={() => onSelectTab('resumes')}
        />
        <StatCard
          label="Portfolios"
          value={stats.portfolios.total}
          note={`${stats.portfolios.published} live, ${stats.portfolios.draft} draft`}
          icon={Globe}
          tint="teal"
          onClick={() => onSelectTab('portfolios')}
        />
        <StatCard
          label="Downloads"
          value={stats.downloads.totalDownloads}
          note={`${stats.downloads.resumePdfs} PDF, ${stats.downloads.portfolioZips} ZIP, ${stats.downloads.qrCards} QR`}
          icon={Download}
          tint="violet"
          onClick={() => onSelectTab('analytics')}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Panel title="New each day" subtitle="The last 14 days">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 4, right: 0, left: -24, bottom: 0 }} barGap={2} barCategoryGap="22%">
                <CartesianGrid vertical={false} stroke="#EEF2F7" />
                <XAxis dataKey="date" tickFormatter={shortDate} minTickGap={16} {...CHART_AXIS} />
                <YAxis allowDecimals={false} {...CHART_AXIS} axisLine={false} />
                <Tooltip labelFormatter={shortDate} {...CHART_TOOLTIP} />
                <Legend itemSorter={null} iconType="circle" iconSize={9} formatter={(t) => <span className="text-sm text-[#475569]">{t}</span>} />
                <Bar isAnimationActive={false} dataKey="newUsers" name="Users" fill={SERIES.users} radius={[4, 4, 0, 0]} maxBarSize={14} />
                <Bar isAnimationActive={false} dataKey="resumesCreated" name="Resumes" fill={SERIES.resumes} radius={[4, 4, 0, 0]} maxBarSize={14} />
                <Bar isAnimationActive={false} dataKey="portfoliosCreated" name="Portfolios" fill={SERIES.portfolios} radius={[4, 4, 0, 0]} maxBarSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="What users have made" subtitle="Every user counted once">
          <UserSplit engagement={stats.engagement} />
        </Panel>
      </div>

      <Panel title="Latest activity">
        {stats.recentActivity.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#64748B]">Sign-ups, new resumes and downloads will show here.</p>
        ) : (
          <ul className="grid gap-x-10 lg:grid-cols-2">
            {stats.recentActivity.map((a) => {
              const look = ACTIVITY_LOOK[a.type] ?? ACTIVITY_LOOK.signup
              const Icon = look.icon
              return (
                <li key={a.id} className="flex items-center gap-3 border-b border-[#EEF2F7] py-3">
                  <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${TINTS[look.tint]}`}>
                    <Icon className="size-[18px]" />
                  </span>
                  <p className="min-w-0 flex-1 text-sm text-[#475569]">
                    <span className="font-semibold text-[#14214F]">{a.userName}</span> {a.details}
                  </p>
                  <time dateTime={a.timestamp} className="shrink-0 text-sm text-[#64748B]">
                    {timeAgo(a.timestamp)}
                  </time>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>
    </div>
  )
}

export default AdminOverviewView
