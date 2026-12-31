import React, { useCallback, useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Clock, RefreshCw, X } from 'lucide-react'
import { DashboardLayout } from './components/DashboardLayout.tsx'
import { WelcomeSection } from './components/WelcomeSection.tsx'
import { ProjectsView } from './components/ProjectsView.tsx'
import { DomainView } from './components/DomainView.tsx'
import { PageHeading } from './components/PageHeading.tsx'
import { ProfileView } from './components/ProfileView.tsx'
import { PublishShareView } from './components/PublishShareView.tsx'
import { BillingAndEntitlementsView } from './components/BillingAndEntitlementsView.tsx'
import { CheckoutModal } from '../../components/payment/CheckoutModal.tsx'
import { useAuth } from '../../app/providers/AuthContext.tsx'
import { cashfreeService } from '../../services/cashfreeService.ts'
import { paymentService } from '../../services/paymentService.ts'
import { Settings } from '../Settings/index.tsx'
import { useWorkspace } from './useWorkspace.ts'
import type { DashboardTab } from './types.ts'

export interface DashboardProps {
  onNavigate?: (route: string) => void
  initialTab?: DashboardTab
}

const TABS: DashboardTab[] = ['overview', 'projects', 'publish', 'domain', 'profile', 'billing', 'settings']

/** The open page is kept in the address, so refresh, back and shared links land on it. */
function tabFromAddress(fallback: DashboardTab): DashboardTab {
  const tab = new URLSearchParams(window.location.search).get('tab') as DashboardTab | null
  return tab && TABS.includes(tab) ? tab : fallback
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate, initialTab = 'overview' }) => {
  const { user, isAdmin } = useAuth()
  const [activeTab, setActiveTab] = useState<DashboardTab>(() => tabFromAddress(initialTab))
  const workspace = useWorkspace()
  const { reload } = workspace

  // Platform administrator accounts are strictly dedicated to the Admin Console
  useEffect(() => {
    if (isAdmin) {
      onNavigate?.('admin')
    }
  }, [isAdmin, onNavigate])

  useEffect(() => {
    const followAddress = () => setActiveTab(tabFromAddress(initialTab))
    window.addEventListener('popstate', followAddress)
    return () => window.removeEventListener('popstate', followAddress)
  }, [initialTab])

  const [checkoutModal, setCheckoutModal] = useState<{
    isOpen: boolean
    productId: string
    productTitle: string
    pricePaise: number
  }>({
    isOpen: false,
    productId: '',
    productTitle: '',
    pricePaise: 0,
  })

  // Cashfree Payment Return URL Verification Handler
  const [returnPaymentStatus, setReturnPaymentStatus] = useState<{
    status: 'idle' | 'verifying' | 'paid' | 'pending' | 'failed'
    orderId?: string
    message?: string
    utr?: string
  }>({ status: 'idle' })

  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const orderId = params.get('order_id')
    if (!orderId) return

    let isMounted = true
    setReturnPaymentStatus({
      status: 'verifying',
      orderId,
      message: 'Verifying payment with Cashfree...',
    })

    const verifyReturnPayment = async () => {
      try {
        const res = await cashfreeService.verifyOrder(orderId)
        if (!isMounted) return

        if (res.success || res.status === 'paid') {
          await paymentService.verifyAndFulfill(
            orderId,
            res.utr || 'CASHFREE_VERIFIED',
            undefined,
            undefined,
            false,
          )
          setReturnPaymentStatus({
            status: 'paid',
            orderId,
            utr: res.utr || 'CONFIRMED',
            message: 'Payment Verified! Your pro feature has been successfully unlocked.',
          })
          reload()
        } else if (res.status === 'pending' || res.status === 'active') {
          setReturnPaymentStatus({
            status: 'pending',
            orderId,
            message: 'Payment is currently processing. Your features will activate once confirmed.',
          })
        } else {
          setReturnPaymentStatus({
            status: 'failed',
            orderId,
            message: `Payment status: ${res.status || 'not completed'}. You can try again anytime.`,
          })
        }
      } catch (err: any) {
        if (!isMounted) return
        setReturnPaymentStatus({
          status: 'failed',
          orderId,
          message: err?.message || 'Payment verification failed. Please try again.',
        })
      } finally {
        try {
          const newUrl = new URL(window.location.href)
          newUrl.searchParams.delete('order_id')
          window.history.replaceState({}, document.title, newUrl.pathname + newUrl.search)
        } catch {
          // ignore
        }
      }
    }

    verifyReturnPayment()

    return () => {
      isMounted = false
    }
  }, [user?.id, reload])

  const selectTab = useCallback(
    (tab: DashboardTab) => {
      if (tab === 'resume' || tab === 'portfolio') {
        onNavigate?.(tab)
        return
      }
      const address = new URL(window.location.href)
      address.searchParams.set('tab', tab)
      if (address.href !== window.location.href) window.history.pushState(window.history.state, '', address)
      setActiveTab(tab)
      window.scrollTo({ top: 0, behavior: 'instant' })
    },
    [onNavigate],
  )

  if (isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F9FC]">
        <p className="text-base font-medium text-[#475569]">Opening the admin console...</p>
      </div>
    )
  }

  const { portfolio } = workspace
  const liveSlug = portfolio?.publication_status === 'published' ? portfolio.slug : null

  return (
    <DashboardLayout activeTab={activeTab} onSelectTab={selectTab} onExitToHome={() => onNavigate?.('home')}>
      {/* Real-Time Payment Return Notification Banner */}
      {returnPaymentStatus.status !== 'idle' && (
        <div
          className={`mb-6 p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all animate-fadeIn ${
            returnPaymentStatus.status === 'paid'
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950 shadow-sm'
              : returnPaymentStatus.status === 'pending'
                ? 'bg-amber-50/80 border-amber-200 text-amber-950 shadow-sm'
                : returnPaymentStatus.status === 'verifying'
                  ? 'bg-blue-50/80 border-blue-200 text-blue-950 shadow-sm'
                  : 'bg-red-50/80 border-red-200 text-red-950 shadow-sm'
          }`}
        >
          <div className="flex items-center gap-3">
            {returnPaymentStatus.status === 'paid' ? (
              <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            ) : returnPaymentStatus.status === 'pending' ? (
              <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
            ) : returnPaymentStatus.status === 'verifying' ? (
              <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 shrink-0">
                <RefreshCw className="w-5 h-5 animate-spin" />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-xl bg-red-100 flex items-center justify-center text-red-700 shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
            )}
            <div>
              <p className="text-sm font-semibold">{returnPaymentStatus.message}</p>
              {returnPaymentStatus.utr && (
                <p className="text-xs text-emerald-700 mt-0.5 font-mono">Reference: {returnPaymentStatus.utr}</p>
              )}
            </div>
          </div>
          <button
            onClick={() => setReturnPaymentStatus({ status: 'idle' })}
            className="p-1.5 hover:bg-black/5 rounded-lg text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div key={activeTab} className="animate-fadeIn">
        {activeTab === 'overview' && <WelcomeSection workspace={workspace} onSelectTab={selectTab} />}
        {activeTab === 'projects' && <ProjectsView onSaved={reload} />}
        {activeTab === 'publish' && (
          <PublishShareView
            onOpenPreview={() => onNavigate?.('portfolio-preview')}
            onOpenEditor={() => onNavigate?.('portfolio')}
            onChanged={reload}
          />
        )}
        {activeTab === 'domain' && (
          <div className="space-y-8">
            <PageHeading title="Custom domain">Show your portfolio on a web address you own, like yourname.com.</PageHeading>
            <DomainView />
          </div>
        )}
        {activeTab === 'profile' && <ProfileView />}
        {activeTab === 'billing' && (
          <BillingAndEntitlementsView
            onOpenCheckout={({ productId, productTitle, pricePaise }) => {
              setCheckoutModal({ isOpen: true, productId, productTitle, pricePaise })
            }}
          />
        )}
        {activeTab === 'settings' && <Settings liveSlug={liveSlug} onOpenPublish={() => selectTab('publish')} />}
      </div>

      {/* Checkout Modal for Feature Entitlements & Platform Passes */}
      <CheckoutModal
        isOpen={checkoutModal.isOpen}
        onClose={() =>
          setCheckoutModal((prev) => ({ ...prev, isOpen: false }))
        }
        productId={checkoutModal.productId}
        productTitle={checkoutModal.productTitle}
        productCategory={
          checkoutModal.productId.includes('template')
            ? 'resume_template'
            : checkoutModal.productId.includes('theme')
            ? 'portfolio_theme'
            : checkoutModal.productId.includes('domain')
            ? 'domain_pass'
            : 'bundle'
        }
        pricePaise={checkoutModal.pricePaise}
        onSuccess={() => {
          setCheckoutModal((prev) => ({ ...prev, isOpen: false }))
          reload()
        }}
      />
    </DashboardLayout>
  )
}

export default Dashboard
