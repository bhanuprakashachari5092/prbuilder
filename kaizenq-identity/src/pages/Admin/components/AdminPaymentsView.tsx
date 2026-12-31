import React, { useState, useEffect } from 'react'
import {
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Search,
  Download,
  IndianRupee,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { Button } from '../../../components/ui/Button.tsx'
import { CHART_AXIS, CHART_TOOLTIP, PageHeader, Panel, SERIES, StatCard, rupees } from './AdminUI.tsx'
import type { AdminConfirmationModalState } from '../types.ts'
import {
  paymentService,
  type AdminPaymentAnalytics,
} from '../../../services/paymentService.ts'

interface AdminPaymentsViewProps {
  onOpenConfirmation: (state: AdminConfirmationModalState) => void
}

export const AdminPaymentsView: React.FC<AdminPaymentsViewProps> = ({ onOpenConfirmation }) => {
  const [analytics, setAnalytics] = useState<AdminPaymentAnalytics | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [isExporting, setIsExporting] = useState<boolean>(false)
  const [isSimulating, setIsSimulating] = useState<boolean>(false)
  const [liveAlert, setLiveAlert] = useState<string | null>(null)

  const loadAnalytics = async () => {
    setLoading(true)
    const res = await paymentService.getAdminPaymentAnalytics()
    if (res.data) {
      setAnalytics(res.data)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadAnalytics()

    // Real-time listener: automatically re-fetches when any transaction is settled
    const unsubscribe = paymentService.subscribeToRevenueUpdates((payload) => {
      loadAnalytics()
      if (payload?.amountRupees) {
        setLiveAlert(`New payment: ₹${payload.amountRupees} for ${payload.productName || payload.orderId || 'an order'}`)
        setTimeout(() => setLiveAlert(null), 5000)
      }
    })

    return () => {
      unsubscribe()
    }
  }, [])

  const handleSimulateLivePayment = async () => {
    setIsSimulating(true)
    try {
      const amounts = [199, 299, 999]
      const chosenAmount = amounts[Math.floor(Math.random() * amounts.length)]
      const productName =
        chosenAmount === 999
          ? 'PR Builder Pro All-Access Pass'
          : chosenAmount === 299
          ? 'Creative Studio Portfolio Theme'
          : 'Modern Professional Resume Template'

      const res = await paymentService.simulateRealtimePayment(chosenAmount, productName)
      setLiveAlert(`Test payment of ₹${res.amountRupees} added.`)
      setTimeout(() => setLiveAlert(null), 5000)
    } finally {
      setIsSimulating(false)
    }
  }

  const handleClearTestPayments = () => {
    onOpenConfirmation({
      isOpen: true,
      title: 'Delete test payments?',
      message:
        'This deletes every order marked as a test, including the ones added with the "Add a test payment" button. Payments from real customers stay. You cannot undo this.',
      confirmLabel: 'Delete test payments',
      confirmVariant: 'danger',
      onConfirm: async () => {
        const res = await paymentService.resetRevenue()
        if (res.error) throw res.error
        await loadAnalytics()
      },
    })
  }

  const handleExportCsv = async () => {
    setIsExporting(true)
    try {
      const csv = await paymentService.exportPaymentsCsv()
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `pr_builder_payments_${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setIsExporting(false)
    }
  }

  // Filter transactions
  const filteredOrders = (analytics?.recentOrders || []).filter((o) => {
    const matchesSearch =
      o.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.utr && o.utr.toLowerCase().includes(searchQuery.toLowerCase())) ||
      o.productName.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' || o.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" subtitle="What customers have paid through Cashfree.">
        <Button
          variant="secondary"
          onClick={loadAnalytics}
          disabled={loading}
          leftIcon={<RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />}
        >
          Refresh
        </Button>
        <Button onClick={handleExportCsv} disabled={isExporting} leftIcon={<Download className="size-4" />} title="Export Financial CSV">
          {isExporting ? 'Preparing…' : 'Download CSV'}
        </Button>
      </PageHeader>

      {/* Live Real-time Alert Banner */}
      {liveAlert && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 text-emerald-600" />
            <span>{liveAlert}</span>
          </div>
          <button
            onClick={() => setLiveAlert(null)}
            className="text-emerald-700 hover:text-emerald-900 text-sm underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total earned" value={rupees(analytics?.totalRevenueRupees || 0)} icon={IndianRupee} tint="blue" />
        <StatCard label="Paid orders" value={analytics?.paidOrdersCount || 0} icon={CheckCircle2} tint="teal" />
        <StatCard label="Not paid yet" value={analytics?.pendingOrdersCount || 0} icon={Clock} tint="amber" />
        <StatCard
          label="Failed or cancelled"
          value={(analytics?.failedOrdersCount || 0) + (analytics?.cancelledOrdersCount || 0)}
          icon={XCircle}
          tint="navy"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Panel title="Earned each day" subtitle="The last 14 days" className="lg:col-span-2">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.dailyTrend || []} margin={{ top: 4, right: 0, left: -8, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#EEF2F7" />
                <XAxis dataKey="label" minTickGap={16} {...CHART_AXIS} />
                <YAxis {...CHART_AXIS} axisLine={false} tickFormatter={(value: number) => rupees(value)} />
                <Tooltip {...CHART_TOOLTIP} formatter={(value) => [rupees(Number(value)), 'Earned']} />
                <Bar isAnimationActive={false} dataKey="revenueRupees" fill={SERIES.users} radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Sales by product">
          <div className="divide-y divide-[#EEF2F7]">
            {(analytics?.revenueByProduct || []).map((p) => (
              <div key={p.productId} className="flex items-baseline justify-between gap-3 py-3 first:pt-0">
                <span className="min-w-0 text-sm">
                  <span className="block font-medium text-[#14214F]">{p.productName}</span>
                  <span className="text-[#64748B]">{p.salesCount} sold</span>
                </span>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-[#14214F]">{rupees(p.revenueRupees)}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Orders */}
      <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#14214F]">All orders</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search order, name or UTR"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search orders"
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#2563EB] bg-[#F8FAFC]"
              />
            </div>

            {/* Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter orders"
              className="py-2 px-3 rounded-xl border border-[#E2E8F0] text-sm bg-[#F8FAFC] focus:outline-none cursor-pointer"
            >
              <option value="all">All orders</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#64748B] font-semibold">
                <th className="whitespace-nowrap pb-3 px-3">Order</th>
                <th className="whitespace-nowrap pb-3 px-3">Customer</th>
                <th className="whitespace-nowrap pb-3 px-3">Product</th>
                <th className="whitespace-nowrap pb-3 px-3">Amount</th>
                <th className="whitespace-nowrap pb-3 px-3">Status</th>
                <th className="whitespace-nowrap pb-3 px-3">UTR</th>
                <th className="whitespace-nowrap pb-3 px-3">Type</th>
                <th className="whitespace-nowrap pb-3 px-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]/60">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#64748B]">
                    No orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((o) => (
                  <tr key={o.orderId} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-3 font-mono font-medium text-[#0F172A]">{o.orderId}</td>
                    <td className="py-3 px-3 font-medium text-[#0F172A]">{o.userName}</td>
                    <td className="py-3 px-3 text-[#0F172A]">{o.productName}</td>
                    <td className="py-3 px-3 font-bold text-[#0F172A]">₹{o.amountRupees.toFixed(2)}</td>
                    <td className="py-3 px-3">
                      {o.status === 'paid' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" />
                          Paid
                        </span>
                      ) : o.status === 'pending' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                          <Clock className="w-3 h-3" />
                          Pending
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                          <XCircle className="w-3 h-3" />
                          {o.status.charAt(0).toUpperCase() + o.status.slice(1)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-[#64748B]">{o.utr || '—'}</td>
                    <td className="py-3 px-3">
                      {o.isSandbox ? (
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                          Test
                        </span>
                      ) : (
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                          Real
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-[#64748B]">
                      {new Date(o.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Testing tools */}
      <Panel title="Testing" subtitle="Test payments are counted in the totals above until you delete them.">
        <div className="flex flex-wrap gap-2.5">
          <Button variant="secondary" onClick={handleSimulateLivePayment} disabled={isSimulating}>
            {isSimulating ? 'Adding…' : 'Add a test payment'}
          </Button>
          <Button variant="secondary" onClick={handleClearTestPayments} className="text-[#BE123C] hover:border-[#FDA4AF] hover:bg-[#FFF1F2]">
            Delete test payments
          </Button>
        </div>
      </Panel>
    </div>
  )
}
