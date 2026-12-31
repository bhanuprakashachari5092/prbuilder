import React, { useState, useEffect } from 'react'
import { useSteadyLoading } from '../../../hooks/useSteadyLoading.ts'
import { ContentLoading } from '../../../components/ui/ContentLoading.tsx'
import {
  CheckCircle2,
  CreditCard,
  Lock,
  ArrowRight,
  RefreshCw,
} from 'lucide-react'
import { Button } from '../../../components/ui/Button.tsx'
import { PageHeading } from './PageHeading.tsx'
import { useAuth } from '../../../app/providers/AuthContext.tsx'
import { useEntitlements } from '../../../hooks/useEntitlements.ts'
import { usePricingCatalog } from '../../../hooks/usePricingCatalog.ts'
import { paymentService, type PaymentOrderRow } from '../../../services/paymentService.ts'

export interface BillingAndEntitlementsViewProps {
  onOpenCheckout?: (params: {
    productId: string
    productTitle: string
    pricePaise: number
  }) => void
}

export const BillingAndEntitlementsView: React.FC<BillingAndEntitlementsViewProps> = ({
  onOpenCheckout,
}) => {
  const { user } = useAuth()
  const {
    hasAllAccessPass,
    hasDomainPass,
    isTemplateUnlocked,
    isThemeUnlocked,
    refreshEntitlements,
  } = useEntitlements()
  const { getProPassPrice, getDomainPassPrice, getTemplatePrice, getThemePrice } = usePricingCatalog()

  const [orders, setOrders] = useState<PaymentOrderRow[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(true)
  const showHistoryLoading = useSteadyLoading(isLoadingHistory)

  const loadHistory = async () => {
    setIsLoadingHistory(true)
    try {
      const res = await paymentService.getUserPaymentHistory()
      if (res.data?.orders) {
        setOrders(res.data.orders)
      }
    } catch (err) {
      console.warn('Failed to fetch payment history:', err)
    } finally {
      setIsLoadingHistory(false)
    }
  }

  useEffect(() => {
    loadHistory()
  }, [user?.id])

  const proPass = getProPassPrice()
  const domainPass = getDomainPassPrice()
  const techTemplate = getTemplatePrice('technical')
  const creativeTheme = getThemePrice('creative')

  return (
    <div className="space-y-6 text-[#111827]">
      <PageHeading
        title="Plans and payments"
        action={
          <Button
            variant="secondary"
            onClick={() => {
              refreshEntitlements()
              loadHistory()
            }}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Refresh
          </Button>
        }
      >
        {hasAllAccessPass
          ? 'You have the lifetime pass. Everything is unlocked.'
          : 'You are on the free plan. Pay once if you need more, there is no subscription.'}
      </PageHeading>

      {/* Active Passes Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Pass 1: Pro All-Access Pass */}
        <div className="p-6 rounded-2xl bg-white ring-1 ring-[#E2E8F0] flex flex-col justify-between">
          <div>
            <div className="mb-3">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-sm font-semibold ${
                  hasAllAccessPass
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {hasAllAccessPass ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Active Lifetime
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3 text-slate-400" /> Locked, {proPass.formatted}
                  </>
                )}
              </span>
            </div>
            <h3 className="text-base font-bold tracking-tight text-[#111827]">
              Lifetime pass, everything unlocked
            </h3>
            <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
              Every template, every theme and your own domain. One payment.
            </p>

            <div className="mt-4 space-y-2 text-sm text-[#111827]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Technical and Modern Professional resume templates</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Creative Studio and Modern Clean portfolio themes</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Connect your own domain</span>
              </div>
            </div>
          </div>

          {!hasAllAccessPass && onOpenCheckout && (
            <div className="mt-4 pt-4 border-t border-[#E2E8F0]">
              <Button
                variant="primary"
                fullWidth
                size="md"
                onClick={() =>
                  onOpenCheckout({
                    productId: 'pro-all-access-pass',
                    productTitle: 'PR Builder Pro All-Access Lifetime Pass',
                    pricePaise: proPass.paise,
                  })
                }
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              >
                Get the lifetime pass for {proPass.formatted}
              </Button>
            </div>
          )}
        </div>

        {/* Pass 2: Custom Domain Pass */}
        <div className="p-6 rounded-2xl bg-white ring-1 ring-[#E2E8F0] flex flex-col justify-between">
          <div>
            <div className="mb-3">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-sm font-semibold ${
                  hasDomainPass || hasAllAccessPass
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {hasDomainPass || hasAllAccessPass ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Active
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3 text-slate-400" /> Locked, {domainPass.formatted}
                  </>
                )}
              </span>
            </div>
            <h3 className="text-base font-bold tracking-tight text-[#111827]">
              Custom domain pass
            </h3>
            <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
              Show your portfolio on a domain you already own, like yourname.com.
            </p>

            <div className="mt-4 space-y-2 text-sm text-[#111827]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Step by step setup for your domain provider</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Secure https address</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>No monthly fee</span>
              </div>
            </div>
          </div>

          {!hasDomainPass && !hasAllAccessPass && onOpenCheckout && (
            <div className="mt-4 pt-4 border-t border-[#E2E8F0]">
              <Button
                variant="outline"
                fullWidth
                size="md"
                onClick={() =>
                  onOpenCheckout({
                    productId: 'custom-domain-pass',
                    productTitle: 'Custom Domain Pass',
                    pricePaise: domainPass.paise,
                  })
                }
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="border-[#E2E8F0] text-[#111827] hover:bg-[#F8FAFC] font-semibold"
              >
                Get the domain pass for {domainPass.formatted}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Feature Entitlements Breakdown */}
      <div className="p-6 rounded-2xl bg-white ring-1 ring-[#E2E8F0] space-y-4">
        <h3 className="text-sm font-bold text-[#111827]">What you can use now</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-sm text-[#475569]">Resume Templates</span>
            <div className="font-bold text-[#111827] mt-1">Classic &amp; Minimal (Free)</div>
            <div className="text-emerald-800 font-semibold mt-1">Free</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-sm text-[#475569]">Pro Templates</span>
            <div className="font-bold text-[#111827] mt-1">Technical &amp; Modern Professional</div>
            <div className={isTemplateUnlocked('technical') ? 'text-emerald-800 font-semibold mt-1' : 'text-[#475569] mt-1'}>
              {isTemplateUnlocked('technical') ? 'Unlocked' : `Locked (${techTemplate.formatted})`}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-sm text-[#475569]">Portfolio Themes</span>
            <div className="font-bold text-[#111827] mt-1">Developer &amp; Midnight</div>
            <div className="text-emerald-800 font-semibold mt-1">Free</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-sm text-[#475569]">Pro Themes</span>
            <div className="font-bold text-[#111827] mt-1">Creative Studio &amp; Modern Clean</div>
            <div className={isThemeUnlocked('creative') ? 'text-emerald-800 font-semibold mt-1' : 'text-[#475569] mt-1'}>
              {isThemeUnlocked('creative') ? 'Unlocked' : `Locked (${creativeTheme.formatted})`}
            </div>
          </div>
        </div>
      </div>

      {/* Payment History Section */}
      <div className="p-6 rounded-2xl bg-white ring-1 ring-[#E2E8F0] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">Payment history</h3>
            <p className="text-sm text-[#475569] mt-0.5">
              Your orders and their status.
            </p>
          </div>
          <span className="text-sm text-[#475569] font-mono">
            {orders.length} {orders.length === 1 ? 'Order' : 'Orders'}
          </span>
        </div>

        {showHistoryLoading ? (
          <ContentLoading label="Getting your payments..." className="min-h-56" />
        ) : orders.length === 0 ? (
          <div className="py-8 text-center rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
            <CreditCard className="w-8 h-8 text-[#94A3B8] mx-auto" />
            <p className="text-sm font-semibold text-[#111827]">
              No payments yet
            </p>
            <p className="text-sm text-[#475569] max-w-sm mx-auto">
              Anything you buy will show up here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#475569] font-semibold">
                  <th className="py-3 px-3">Order ID</th>
                  <th className="py-3 px-3">Product</th>
                  <th className="py-3 px-3">Amount</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-3 font-mono text-[11px] text-[#475569]">
                      {o.id.slice(0, 8)}
                    </td>
                    <td className="py-3 px-3 font-medium text-[#111827]">
                      {(o as unknown as { productName?: string }).productName || o.product_id}
                    </td>
                    <td className="py-3 px-3 font-bold text-[#111827]">
                      ₹{(o.amount_paise / 100).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-[#475569]">
                      {new Date(o.created_at).toLocaleDateString([], {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold ${
                          o.status === 'paid'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : o.status === 'cancelled'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {o.status === 'paid' && <CheckCircle2 className="w-3 h-3" />}
                        {(o.status || 'pending').toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
