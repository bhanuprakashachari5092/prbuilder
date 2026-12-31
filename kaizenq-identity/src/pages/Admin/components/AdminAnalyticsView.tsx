import React, { useState, useEffect, useCallback } from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'
import { AlertCircle, RefreshCw } from 'lucide-react'
import {
  adminService,
  type GrowthDataPoint,
  type AdminOverviewStats,
} from '../../../services/adminService.ts'
import { Button } from '../../../components/ui/Button.tsx'
import { ContentLoading } from '../../../components/ui/ContentLoading.tsx'
import { CHART_AXIS, CHART_TOOLTIP, PageHeader, Panel, SERIES, Segmented, UserSplit, shortDate } from './AdminUI.tsx'

interface AdminAnalyticsViewProps {
  stats: AdminOverviewStats | null
}

type CountKey = Exclude<keyof GrowthDataPoint, 'date'>
interface Series {
  key: CountKey
  name: string
  color: string
  stack?: string
}

const COLUMNS: Array<[CountKey, string]> = [
  ['newUsers', 'New users'],
  ['resumesCreated', 'Resumes'],
  ['portfoliosCreated', 'Portfolios'],
  ['publishedPortfolios', 'Live portfolios'],
  ['resumeDownloads', 'Resume PDFs'],
  ['portfolioDownloads', 'Portfolio ZIPs'],
]

const CountChart: React.FC<{ data: GrowthDataPoint[]; series: Series[]; tall?: boolean }> = ({ data, series, tall }) => (
  <div className={tall ? 'h-72' : 'h-60'}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 4, right: 0, left: -24, bottom: 0 }} barGap={2} barCategoryGap="22%">
        <CartesianGrid vertical={false} stroke="#EEF2F7" />
        <XAxis dataKey="date" tickFormatter={shortDate} minTickGap={24} {...CHART_AXIS} />
        <YAxis allowDecimals={false} {...CHART_AXIS} axisLine={false} />
        <Tooltip labelFormatter={shortDate} {...CHART_TOOLTIP} />
        {series.length > 1 && (
          <Legend itemSorter={null} iconType="circle" iconSize={9} formatter={(t) => <span className="text-sm text-[#475569]">{t}</span>} />
        )}
        {series.map((s, i) => (
          <Bar
            isAnimationActive={false}
            key={s.key}
            dataKey={s.key}
            name={s.name}
            fill={s.color}
            stackId={s.stack}
            maxBarSize={24}
            radius={s.stack && i < series.length - 1 ? 0 : [4, 4, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  </div>
)

export const AdminAnalyticsView: React.FC<AdminAnalyticsViewProps> = ({ stats }) => {
  const [daysWindow, setDaysWindow] = useState<number>(30)
  const [groupingMode, setGroupingMode] = useState<'daily' | 'weekly' | 'monthly'>('daily')
  const [growthData, setGrowthData] = useState<GrowthDataPoint[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    const res = await adminService.getGrowthAnalytics(daysWindow)
    if (res.error) {
      setError(res.error.message || 'Failed to query growth analytics')
    } else {
      setGrowthData(res.data)
    }
    setIsLoading(false)
  }, [daysWindow])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  // Aggregation of time series by day, week, or month
  const aggregatedData = React.useMemo(() => {
    if (groupingMode === 'daily') return growthData
    if (groupingMode === 'monthly') {
      const map = new Map<string, GrowthDataPoint>()
      growthData.forEach((pt) => {
        const key = pt.date.slice(0, 7)
        const existing = map.get(key) || {
          date: key,
          newUsers: 0,
          resumesCreated: 0,
          portfoliosCreated: 0,
          publishedPortfolios: 0,
          draftPortfolios: 0,
          resumeDownloads: 0,
          portfolioDownloads: 0,
          totalDownloads: 0,
        }
        map.set(key, {
          date: key,
          newUsers: existing.newUsers + pt.newUsers,
          resumesCreated: existing.resumesCreated + pt.resumesCreated,
          portfoliosCreated: existing.portfoliosCreated + pt.portfoliosCreated,
          publishedPortfolios: existing.publishedPortfolios + pt.publishedPortfolios,
          draftPortfolios: existing.draftPortfolios + pt.draftPortfolios,
          resumeDownloads: (existing.resumeDownloads || 0) + (pt.resumeDownloads || 0),
          portfolioDownloads: (existing.portfolioDownloads || 0) + (pt.portfolioDownloads || 0),
          totalDownloads: (existing.totalDownloads || 0) + (pt.totalDownloads || 0),
        })
      })
      return Array.from(map.values())
    }
    // weekly
    const list: GrowthDataPoint[] = []
    for (let i = 0; i < growthData.length; i += 7) {
      const slice = growthData.slice(i, i + 7)
      list.push({
        date: slice[0].date,
        newUsers: slice.reduce((a, b) => a + b.newUsers, 0),
        resumesCreated: slice.reduce((a, b) => a + b.resumesCreated, 0),
        portfoliosCreated: slice.reduce((a, b) => a + b.portfoliosCreated, 0),
        publishedPortfolios: slice.reduce((a, b) => a + b.publishedPortfolios, 0),
        draftPortfolios: slice.reduce((a, b) => a + b.draftPortfolios, 0),
        resumeDownloads: slice.reduce((a, b) => a + (b.resumeDownloads || 0), 0),
        portfolioDownloads: slice.reduce((a, b) => a + (b.portfolioDownloads || 0), 0),
        totalDownloads: slice.reduce((a, b) => a + (b.totalDownloads || 0), 0),
      })
    }
    return list
  }, [growthData, groupingMode])

  const total = (key: CountKey) => growthData.reduce((sum, d) => sum + (d[key] || 0), 0)
  const count = (key: CountKey) => <span className="text-2xl font-bold text-[#14214F]">{total(key)}</span>

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" subtitle="Sign-ups, new work and downloads over time.">
        <Button variant="secondary" onClick={fetchAnalytics} disabled={isLoading} leftIcon={<RefreshCw className="size-4" />}>
          Refresh
        </Button>
      </PageHeader>

      <div className="flex flex-wrap gap-3">
        <Segmented
          label="How far back"
          value={daysWindow}
          onChange={setDaysWindow}
          options={[[7, '7 days'], [30, '30 days'], [90, '90 days'], [365, '1 year']]}
        />
        <Segmented
          label="Group by"
          value={groupingMode}
          onChange={setGroupingMode}
          options={[['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']]}
        />
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="size-5 shrink-0 text-rose-600" />
          <span className="flex-1">The numbers did not load. {error}</span>
          <Button variant="secondary" size="sm" className="text-sm" onClick={fetchAnalytics}>
            Try again
          </Button>
        </div>
      )}

      {isLoading && growthData.length === 0 ? (
        <ContentLoading label="Loading the numbers" />
      ) : (
        <>
          <Panel title="New users" action={count('newUsers')}>
            <CountChart tall data={aggregatedData} series={[{ key: 'newUsers', name: 'New users', color: SERIES.users }]} />
          </Panel>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Resumes started" action={count('resumesCreated')}>
              <CountChart data={aggregatedData} series={[{ key: 'resumesCreated', name: 'Resumes', color: SERIES.resumes }]} />
            </Panel>

            <Panel title="Portfolios started" subtitle="Split by whether they are live now" action={count('portfoliosCreated')}>
              <CountChart
                data={aggregatedData}
                series={[
                  { key: 'publishedPortfolios', name: 'Live', color: SERIES.portfolios, stack: 'p' },
                  { key: 'draftPortfolios', name: 'Draft', color: SERIES.muted, stack: 'p' },
                ]}
              />
            </Panel>

            <Panel title="Downloads" action={count('totalDownloads')}>
              <CountChart
                data={aggregatedData}
                series={[
                  { key: 'resumeDownloads', name: 'Resume PDF', color: SERIES.resumes },
                  { key: 'portfolioDownloads', name: 'Portfolio ZIP', color: SERIES.portfolios },
                ]}
              />
            </Panel>

            <Panel title="What users have made" subtitle="Every user counted once">
              {stats && <UserSplit engagement={stats.engagement} />}
            </Panel>
          </div>

          <details className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-6">
            <summary className="cursor-pointer text-sm font-semibold text-[#2563EB]">Show these numbers as a table</summary>
            <div className="mt-4 max-h-96 overflow-x-auto overflow-y-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="sticky top-0 bg-white text-[#64748B]">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Date</th>
                    {COLUMNS.map(([key, name]) => (
                      <th key={key} className="px-3 py-2 text-right font-medium">
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F7] text-[#334155]">
                  {aggregatedData.map((row) => (
                    <tr key={row.date}>
                      <td className="py-2 pr-4">{shortDate(row.date)}</td>
                      {COLUMNS.map(([key]) => (
                        <td key={key} className="px-3 py-2 text-right tabular-nums">
                          {row[key] || 0}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </div>
  )
}
