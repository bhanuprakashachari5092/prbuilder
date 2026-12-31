import React, { useState, useEffect, useCallback } from 'react'
import {
  LayoutDashboard,
  Users,
  FileText,
  Globe,
  BarChart3,
  FileSpreadsheet,
  ShieldCheck,
  Settings,
  Menu,
  X,
  LogOut,
  ExternalLink,
  Search,
  RefreshCw,
  CreditCard,
  Tag,
  IndianRupee,
  PanelLeft,
} from 'lucide-react'
import { PRLogo } from '../../components/brand/PRLogo.tsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.tsx'
import { cn } from '../../lib/utils.ts'
import { useAuth } from '../../app/providers/AuthContext.tsx'
import { collection, onSnapshot } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../../lib/firebase.ts'
import { adminService, type AdminOverviewStats } from '../../services/adminService.ts'
import type { AdminTab, AdminConfirmationModalState } from './types.ts'

// Views
import { AdminOverviewView } from './components/AdminOverviewView.tsx'
import { AdminUsersView } from './components/AdminUsersView.tsx'
import { AdminResumesView } from './components/AdminResumesView.tsx'
import { AdminPortfoliosView } from './components/AdminPortfoliosView.tsx'
import { AdminPaymentsView } from './components/AdminPaymentsView.tsx'
import { AdminCouponsView } from './components/AdminCouponsView.tsx'
import { AdminPricingView } from './components/AdminPricingView.tsx'
import { AdminAnalyticsView } from './components/AdminAnalyticsView.tsx'
import { AdminReportsView } from './components/AdminReportsView.tsx'
import { AdminAuditLogsView } from './components/AdminAuditLogsView.tsx'
import { AdminSettingsView } from './components/AdminSettingsView.tsx'

interface AdminDashboardProps {
  onExitToHome?: () => void
}

interface NavItem {
  id: AdminTab
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const NAV_GROUPS: Array<{ label: string; items: NavItem[] }> = [
  { label: 'Home', items: [{ id: 'overview', label: 'Overview', icon: LayoutDashboard }] },
  {
    label: 'People and work',
    items: [
      { id: 'users', label: 'Users', icon: Users },
      { id: 'resumes', label: 'Resumes', icon: FileText },
      { id: 'portfolios', label: 'Portfolios', icon: Globe },
    ],
  },
  {
    label: 'Money',
    items: [
      { id: 'payments', label: 'Payments', icon: CreditCard },
      { id: 'coupons', label: 'Coupons', icon: Tag },
      { id: 'pricing', label: 'Prices', icon: IndianRupee },
    ],
  },
  {
    label: 'Numbers',
    items: [
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'reports', label: 'Downloads', icon: FileSpreadsheet },
    ],
  },
  {
    label: 'Site',
    items: [
      { id: 'audit-logs', label: 'Admin history', icon: ShieldCheck },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
]

/** These pages have no search box of their own, so the top bar offers one for users. */
const TABS_WITH_USER_SEARCH: AdminTab[] = ['overview', 'analytics', 'reports', 'settings']

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onExitToHome }) => {
  const { user, profile, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState<AdminTab>('overview')
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Real-time overview stats
  const [stats, setStats] = useState<AdminOverviewStats | null>(null)
  const [isStatsLoading, setIsStatsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  // Top header search query across dashboard views
  const [searchQuery, setSearchQuery] = useState('')

  // Cross-entity navigation states
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null)
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<string | null>(null)

  // Confirmation modal state
  const [confirmationModal, setConfirmationModal] = useState<AdminConfirmationModalState>({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    confirmVariant: 'primary',
    onConfirm: () => {},
  })
  const [isConfirming, setIsConfirming] = useState(false)
  const [confirmError, setConfirmError] = useState<string | null>(null)

  const loadStats = useCallback(async () => {
    setIsStatsLoading(true)
    const res = await adminService.getOverviewStats()
    if (res.data) {
      setStats(res.data)
      setLastUpdated(new Date())
    }
    setIsStatsLoading(false)
  }, [])

  useEffect(() => {
    loadStats()

    let debounceTimer: ReturnType<typeof setTimeout> | null = null

    const triggerDebouncedRefresh = () => {
      if (debounceTimer) clearTimeout(debounceTimer)
      debounceTimer = setTimeout(() => {
        loadStats()
      }, 500)
    }

    const handleRevenueEvent = () => triggerDebouncedRefresh()
    if (typeof window !== 'undefined') {
      window.addEventListener('pr-builder:revenue-updated', handleRevenueEvent)
    }

    const unsubscribes: Array<() => void> = []
    if (isFirebaseConfigured()) {
      const collectionsToWatch = ['profiles', 'resumes', 'portfolios', 'analytics_events', 'payment_orders']
      for (const colName of collectionsToWatch) {
        unsubscribes.push(onSnapshot(collection(db, colName), triggerDebouncedRefresh))
      }
    }

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer)
      if (typeof window !== 'undefined') {
        window.removeEventListener('pr-builder:revenue-updated', handleRevenueEvent)
      }
      unsubscribes.forEach((unsub) => unsub())
    }
  }, [loadStats])

  const handleOpenConfirmation = (state: AdminConfirmationModalState) => {
    setConfirmError(null)
    setConfirmationModal(state)
  }

  const handleCloseConfirmation = () => {
    setConfirmationModal((prev) => ({ ...prev, isOpen: false }))
  }

  const handleConfirmAction = async () => {
    setIsConfirming(true)
    setConfirmError(null)
    try {
      await confirmationModal.onConfirm()
      handleCloseConfirmation()
      // Reload stats after destructive mutations
      loadStats()
    } catch (err) {
      console.error('Confirmation action error:', err)
      setConfirmError('That did not work. Please check your connection and try again.')
    } finally {
      setIsConfirming(false)
    }
  }

  const openTab = (tab: AdminTab) => {
    setSelectedUserId(null)
    setSelectedResumeId(null)
    setSelectedPortfolioId(null)
    setSearchQuery('')
    setActiveTab(tab)
    setIsMobileMenuOpen(false)
    window.scrollTo({ top: 0 })
  }

  useEffect(() => {
    if (!isMobileMenuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsMobileMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isMobileMenuOpen])

  const activeGroup = NAV_GROUPS.find((g) => g.items.some((i) => i.id === activeTab))
  const activeItem = activeGroup?.items.find((i) => i.id === activeTab)
  const adminName = profile?.display_name || user?.email || 'Admin'
  const initial = adminName.charAt(0).toUpperCase()

  return (
    <div className="min-h-screen bg-[#F5F8FF] flex text-[#334155] font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Mobile Sidebar Backdrop */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-[#0B1433]/50 lg:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[linear-gradient(180deg,#14214F,#0E1839)] text-white transition-[translate,width,visibility] duration-300 ease-out lg:visible lg:translate-x-0',
          isMobileMenuOpen ? 'visible translate-x-0' : 'invisible -translate-x-full',
          isSidebarCollapsed && 'lg:w-20',
        )}
      >
        <div className={cn('flex h-16 shrink-0 items-center justify-between px-5', isSidebarCollapsed && 'lg:justify-center lg:px-0')}>
          <span className={cn(isSidebarCollapsed && 'lg:hidden')}>
            <PRLogo size="md" tile theme="dark" tagline="Admin" />
          </span>
          {isSidebarCollapsed && (
            <span className="hidden lg:block">
              <PRLogo size="md" tile monogramOnly />
            </span>
          )}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden grid size-10 place-items-center rounded-xl text-white/70 hover:bg-white/10 hover:text-white"
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav aria-label="Admin pages" className="flex-1 overflow-y-auto px-3 pb-4 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.25)_transparent]">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mt-4 first:mt-2">
              <p className={cn('mb-1 px-3 text-xs font-medium text-[#9FB0DC]', isSidebarCollapsed && 'lg:sr-only')}>
                {group.label}
              </p>
              {group.items.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => openTab(id)}
                    aria-current={isActive ? 'page' : undefined}
                    title={isSidebarCollapsed ? label : undefined}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-white',
                      isActive ? 'bg-white text-[#14214F]' : 'text-[#D5DEF5] hover:bg-white/10 hover:text-white',
                      isSidebarCollapsed && 'lg:justify-center lg:px-0',
                    )}
                  >
                    <Icon className={cn('size-[18px] shrink-0', isActive && 'text-[#2563EB]')} />
                    <span className={cn('truncate', isSidebarCollapsed && 'lg:sr-only')}>{label}</span>
                  </button>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="shrink-0 space-y-1 border-t border-white/10 p-3">
          {onExitToHome && (
            <button
              type="button"
              onClick={onExitToHome}
              title={isSidebarCollapsed ? 'Open the website' : undefined}
              className={cn(
                'flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#D5DEF5] transition-colors hover:bg-white/10 hover:text-white',
                isSidebarCollapsed && 'lg:justify-center lg:px-0',
              )}
            >
              <ExternalLink className="size-[18px] shrink-0" />
              <span className={cn(isSidebarCollapsed && 'lg:sr-only')}>Open the website</span>
            </button>
          )}
          <button
            type="button"
            onClick={signOut}
            title={isSidebarCollapsed ? 'Sign out' : undefined}
            className={cn(
              'flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#D5DEF5] transition-colors hover:bg-white/10 hover:text-white',
              isSidebarCollapsed && 'lg:justify-center lg:px-0',
            )}
          >
            <LogOut className="size-[18px] shrink-0" />
            <span className={cn(isSidebarCollapsed && 'lg:sr-only')}>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col transition-[padding] duration-300 ease-out',
          isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64',
        )}
      >
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-[#E2E8F0] bg-white px-4 md:px-8">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="-ml-2 grid size-10 shrink-0 place-items-center rounded-xl text-[#14214F] hover:bg-[#EFF6FF] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
            className="-ml-2 hidden size-10 shrink-0 cursor-pointer place-items-center rounded-xl text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB] lg:grid"
            aria-label={isSidebarCollapsed ? 'Expand the menu' : 'Shrink the menu'}
            title={isSidebarCollapsed ? 'Expand the menu' : 'Shrink the menu'}
          >
            <PanelLeft className="size-5" />
          </button>

          <p className="min-w-0 truncate text-sm font-semibold text-[#14214F]">
            {activeGroup && activeGroup.items.length > 1 && (
              <span className="hidden font-normal text-[#64748B] sm:inline">{activeGroup.label} / </span>
            )}
            {activeItem?.label}
          </p>

          <div className="ml-auto flex items-center gap-2.5">
            {TABS_WITH_USER_SEARCH.includes(activeTab) && (
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (searchQuery.trim()) setActiveTab('users')
                }}
                className="relative hidden w-64 md:block xl:w-80"
              >
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Find a user by name or email"
                  placeholder="Find a user by name or email"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-[#14214F] transition-colors placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </form>
            )}

            <button
              type="button"
              onClick={loadStats}
              disabled={isStatsLoading}
              title="Load the latest numbers"
              className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#E2E8F0] px-3 text-sm font-medium text-[#475569] transition-colors hover:border-[#9DBCF9] hover:text-[#2563EB]"
            >
              <RefreshCw className={cn('size-4', isStatsLoading && 'animate-spin')} />
              <span className="sr-only sm:not-sr-only">
                Updated {lastUpdated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
              </span>
            </button>

            <div className="flex items-center gap-2.5 border-l border-[#E2E8F0] pl-3">
              <span className="grid size-9 place-items-center rounded-full bg-[#2563EB] text-sm font-bold text-white" title={user?.email || undefined}>
                {initial}
              </span>
              <span className="hidden max-w-36 truncate text-sm font-semibold text-[#14214F] lg:block">{adminName}</span>
            </div>
          </div>
        </header>

        {/* View Content Container */}
        <main className="stage-3d flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <AdminOverviewView stats={stats} adminName={profile?.display_name || ''} onSelectTab={openTab} onRefresh={loadStats} />
          )}

          {activeTab === 'users' && (
            <AdminUsersView
              initialUserId={selectedUserId}
              globalSearch={searchQuery}
              onNavigateToResumes={(resumeId) => {
                if (resumeId) setSelectedResumeId(resumeId)
                setActiveTab('resumes')
              }}
              onNavigateToPortfolios={(portfolioId) => {
                if (portfolioId) setSelectedPortfolioId(portfolioId)
                setActiveTab('portfolios')
              }}
            />
          )}

          {activeTab === 'resumes' && (
            <AdminResumesView
              onOpenConfirmation={handleOpenConfirmation}
              initialResumeId={selectedResumeId}
              globalSearch={searchQuery}
              onNavigateToUser={(uid) => {
                setSelectedUserId(uid)
                setActiveTab('users')
              }}
            />
          )}

          {activeTab === 'portfolios' && (
            <AdminPortfoliosView
              stats={stats}
              onOpenConfirmation={handleOpenConfirmation}
              initialPortfolioId={selectedPortfolioId}
              globalSearch={searchQuery}
              onNavigateToUser={(uid) => {
                setSelectedUserId(uid)
                setActiveTab('users')
              }}
            />
          )}

          {activeTab === 'payments' && <AdminPaymentsView onOpenConfirmation={handleOpenConfirmation} />}

          {activeTab === 'coupons' && <AdminCouponsView />}

          {activeTab === 'pricing' && <AdminPricingView />}

          {activeTab === 'analytics' && <AdminAnalyticsView stats={stats} />}

          {activeTab === 'reports' && <AdminReportsView stats={stats} />}

          {activeTab === 'audit-logs' && <AdminAuditLogsView globalSearch={searchQuery} />}

          {activeTab === 'settings' && <AdminSettingsView />}
        </main>
      </div>

      {/* Asks before anything is deleted or taken offline */}
      {confirmationModal.isOpen && (
        <ConfirmDialog
          title={confirmationModal.title}
          confirmLabel={confirmationModal.confirmLabel}
          danger={confirmationModal.confirmVariant === 'danger'}
          isLoading={isConfirming}
          onConfirm={handleConfirmAction}
          onCancel={handleCloseConfirmation}
        >
          {confirmationModal.message}
          {confirmError && (
            <span role="alert" className="mt-3 block font-medium text-[#BE123C]">
              {confirmError}
            </span>
          )}
        </ConfirmDialog>
      )}
    </div>
  )
}

export default AdminDashboard
