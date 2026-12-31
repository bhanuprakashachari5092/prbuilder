import React, { useState } from 'react'
import type { PortfolioData, PortfolioThemeId } from './types.ts'
import { portfolioHasContent } from './storage.ts'
import { usePortfolioDraft } from './usePortfolioDraft.ts'
import { SAMPLE_PORTFOLIO_DATA, DEFAULT_EMPTY_PORTFOLIO } from './sampleData.ts'
import { PortfolioToolbar } from './components/builder/PortfolioToolbar.tsx'
import { PortfolioValidationBar } from './components/builder/PortfolioValidationBar.tsx'
import { PortfolioEditor, type PortfolioAccordionSection } from './components/builder/PortfolioEditor.tsx'
import { PortfolioPreviewFrame } from './components/builder/PortfolioPreviewFrame.tsx'
import { GuidedStepperBar, type StepItem } from '../../components/ui/GuidedStepperBar.tsx'
import { ResumeImportModal } from './components/builder/ResumeImportModal.tsx'
import { DraftConflictDialog } from '../../components/auth/DraftConflictDialog.tsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.tsx'
import { FlyingPapers } from '../../components/brand/FlyingPapers.tsx'
import { useSteadyLoading } from '../../hooks/useSteadyLoading.ts'
import { PortfolioCompletionModal } from '../../components/portfolio/PortfolioCompletionModal.tsx'
import { CheckoutModal } from '../../components/payment/CheckoutModal.tsx'
import { PremiumUpgradeModal } from '../../components/payment/PremiumUpgradeModal.tsx'
import { PortfolioPricingSection } from './components/builder/PortfolioPricingSection.tsx'
import { useApp } from '../../app/providers/AppContext.ts'
import { useEntitlements } from '../../hooks/useEntitlements.ts'
import { X, CheckCircle2 } from 'lucide-react'

export interface PortfolioProps {
  onBack?: () => void
  onViewPublic?: () => void
}

export const PortfolioPage: React.FC<PortfolioProps> = ({ onBack, onViewPublic }) => {
  const { setCurrentRoute } = useApp()
  const entitlements = useEntitlements()
  const { isThemeUnlocked, refreshEntitlements } = entitlements

  const draft = usePortfolioDraft()
  const isOpening = useSteadyLoading(draft.isLoading)
  const { data: portfolioData, row: cloudPortfolio, change: handleDataChange, accountName, accountEmail } = draft

  const [isPricingOpen, setIsPricingOpen] = useState(false)
  const [isStyleOpen, setIsStyleOpen] = useState(false)
  const [isSampleConfirmOpen, setIsSampleConfirmOpen] = useState(false)
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor')
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false)
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false)
  const [isCompletionModalOpen, setIsCompletionModalOpen] = useState<boolean>(false)
  const [unlockedSuccessMsg, setUnlockedSuccessMsg] = useState<string | null>(null)
  const [upgradeModal, setUpgradeModal] = useState<{
    isOpen: boolean
    itemId: PortfolioThemeId
  }>({
    isOpen: false,
    itemId: 'creative',
  })
  const [checkoutModal, setCheckoutModal] = useState<{
    isOpen: boolean
    productId: string
    productTitle: string
    pricePaise: number
    couponCode?: string
    autoLaunchCashfree?: boolean
    targetTheme?: PortfolioThemeId
  }>({
    isOpen: false,
    productId: '',
    productTitle: '',
    pricePaise: 29900,
  })

  // 10-Step Guided Portfolio Builder Workflow
  const PORTFOLIO_STEPS: StepItem[] = [
    { id: 'profile', label: 'Profile & Bio', shortLabel: 'Profile' },
    { id: 'skills', label: 'Core Skills', shortLabel: 'Skills' },
    { id: 'projects', label: 'Featured Projects', shortLabel: 'Projects' },
    { id: 'experience', label: 'Work Experience', shortLabel: 'Experience' },
    { id: 'education', label: 'Education', shortLabel: 'Education' },
    { id: 'contact', label: 'Contact & Links', shortLabel: 'Contact' },
    { id: 'theme', label: 'Theme Selection', shortLabel: 'Theme' },
    { id: 'customization', label: 'Layout & Styling', shortLabel: 'Design' },
    { id: 'preview', label: 'Live Preview', shortLabel: 'Preview' },
    { id: 'publish', label: 'Publish & Launch', shortLabel: 'Publish' },
  ]

  const [activeStepIndex, setActiveStepIndex] = useState<number>(0)
  const [activeSection, setActiveSection] = useState<PortfolioAccordionSection>('profile')

  // Publishing uses the saved copy, so save the last edits first
  const openPublish = async () => {
    await draft.flush()
    setIsCompletionModalOpen(true)
  }

  const handleStepClick = (index: number) => {
    setActiveStepIndex(index)
    const step = PORTFOLIO_STEPS[index]
    if (!step) return

    if (
      ['profile', 'skills', 'projects', 'experience', 'education', 'contact'].includes(
        step.id,
      )
    ) {
      setActiveSection(step.id as PortfolioAccordionSection)
      setMobileView('editor')
      setIsPricingOpen(false)
    } else if (step.id === 'theme') {
      setIsPricingOpen(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (step.id === 'customization') {
      setIsPricingOpen(false)
      setIsStyleOpen(true)
    } else if (step.id === 'preview') {
      setMobileView('preview')
    } else if (step.id === 'publish') {
      openPublish()
    }
  }

  const handleNextStep = () => {
    if (activeStepIndex < PORTFOLIO_STEPS.length - 1) {
      handleStepClick(activeStepIndex + 1)
    }
  }

  const handlePrevStep = () => {
    if (activeStepIndex > 0) {
      handleStepClick(activeStepIndex - 1)
    }
  }

  const stepsWithCompletion = PORTFOLIO_STEPS.map((step) => {
    let isCompleted = false
    if (step.id === 'profile') {
      isCompleted = Boolean(portfolioData.profile.fullName && portfolioData.profile.title)
    } else if (step.id === 'skills') {
      isCompleted =
        (portfolioData.skills.languages.length +
          portfolioData.skills.frameworks.length +
          portfolioData.skills.tools.length) >
        0
    } else if (step.id === 'projects') {
      isCompleted = portfolioData.projects.length > 0 && Boolean(portfolioData.projects[0]?.title)
    } else if (step.id === 'experience') {
      isCompleted = portfolioData.experience.length > 0
    } else if (step.id === 'education') {
      isCompleted = portfolioData.education.length > 0
    } else if (step.id === 'contact') {
      isCompleted = Boolean(
        portfolioData.profile.email ||
          portfolioData.contact?.email ||
          (portfolioData.contact?.socialLinks && portfolioData.contact.socialLinks.length > 0),
      )
    } else if (step.id === 'theme') {
      isCompleted = Boolean(portfolioData.theme)
    } else if (step.id === 'customization') {
      isCompleted = true
    } else if (step.id === 'preview') {
      isCompleted = false
    } else if (step.id === 'publish') {
      isCompleted = false
    }
    return { ...step, isCompleted }
  })

  // Theme switch (preserves all data; gates Pro themes behind PremiumUpgradeModal)
  const handleChangeTheme = (theme: PortfolioThemeId) => {
    if (!isThemeUnlocked(theme)) {
      setUpgradeModal({
        isOpen: true,
        itemId: theme,
      })
      return
    }
    handleDataChange({
      ...portfolioData,
      theme,
    })
  }

  // Slug edit
  const handleChangeSlug = (slug: string) => {
    handleDataChange({
      ...portfolioData,
      profile: {
        ...portfolioData.profile,
        slug,
      },
    })
  }

  const loadSample = () => {
    setIsSampleConfirmOpen(false)
    handleDataChange({
      ...SAMPLE_PORTFOLIO_DATA,
      profile: {
        ...SAMPLE_PORTFOLIO_DATA.profile,
        fullName: accountName || SAMPLE_PORTFOLIO_DATA.profile.fullName,
        email: accountEmail || SAMPLE_PORTFOLIO_DATA.profile.email,
        slug: portfolioData.profile.slug,
      },
    })
  }

  const handleConfirmClearAll = () => {
    setIsResetConfirmOpen(false)
    handleDataChange({
      ...DEFAULT_EMPTY_PORTFOLIO,
      profile: {
        ...DEFAULT_EMPTY_PORTFOLIO.profile,
        fullName: accountName,
        email: accountEmail,
        slug: portfolioData.profile.slug,
      },
    })
  }

  // Confirm import from ATS resume
  const handleConfirmImport = (imported: PortfolioData) => {
    handleDataChange(imported)
  }

  const isPublished = cloudPortfolio?.publication_status === 'published'

  if (isOpening) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#DCE9FF]" role="status">
        <div className="w-full">
          <FlyingPapers />
          <p className="mt-6 text-center text-base font-medium text-[#334155]">Opening your portfolio...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#111827] flex flex-col">
      {/* Header Toolbar */}
      <PortfolioToolbar
        data={portfolioData}
        onChangeSlug={handleChangeSlug}
        onChangeTheme={handleChangeTheme}
        isThemeUnlocked={isThemeUnlocked}
        onSaveDraft={draft.saveNow}
        saveState={draft.saveState}
        saveText={draft.saveText}
        publishedSlug={isPublished ? cloudPortfolio?.slug : null}
        isStyleOpen={isStyleOpen}
        onStyleOpenChange={setIsStyleOpen}
        onLoadSample={() => (portfolioHasContent(portfolioData) ? setIsSampleConfirmOpen(true) : loadSample())}
        onClearAll={() => setIsResetConfirmOpen(true)}
        onOpenImportModal={() => setIsImportModalOpen(true)}
        onViewPublic={() => onViewPublic?.()}
        onOpenCompletionModal={openPublish}
        onBack={onBack}
        mobileView={mobileView}
        onToggleMobileView={setMobileView}
        onChangeCustomization={(customization) =>
          handleDataChange({
            ...portfolioData,
            customization,
          })
        }
      />

      {/* Unlocked Entitlement Success Feedback Banner */}
      {unlockedSuccessMsg && (
        <div className="bg-emerald-700 text-white px-4 py-2.5 flex items-center justify-between text-xs font-semibold shadow-md animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-100" />
            <span>{unlockedSuccessMsg}</span>
          </div>
          <button
            onClick={() => setUnlockedSuccessMsg(null)}
            className="p-1 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
            aria-label="Dismiss banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Guided 10-Step Workflow Stepper Bar */}
      <GuidedStepperBar
        steps={stepsWithCompletion}
        activeStepIndex={activeStepIndex}
        onStepClick={handleStepClick}
        onNext={handleNextStep}
        onPrev={handlePrevStep}
      />

      {/* Top Pricing & Themes Section */}
      <PortfolioPricingSection
        isExpanded={isPricingOpen}
        onExpandedChange={setIsPricingOpen}
        currentTheme={portfolioData.theme}
        onSelectTheme={handleChangeTheme}
        entitlements={entitlements}
        onProceedToCheckout={(productId, amountPaise, title, couponCode) => {
          setCheckoutModal({
            isOpen: true,
            productId,
            productTitle: title,
            pricePaise: amountPaise,
            couponCode,
            autoLaunchCashfree: true,
            targetTheme: productId.includes('theme')
              ? (productId.replace('pro-theme-', '') as PortfolioThemeId)
              : undefined,
          })
        }}
        onNavigateToDomainManager={() => {
          setCurrentRoute('publish')
        }}
      />

      {/* Responsive Split Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row lg:items-start">
        {/* Left Column: Form Editor */}
        <div
          className={`w-full lg:w-[48%] xl:w-[45%] flex flex-col border-r border-[#E2E8F0] bg-white ${
            mobileView === 'preview' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div>
            {/* Validation & Completeness Bar */}
            <PortfolioValidationBar data={portfolioData} />

            {/* Interactive Accordion Editor */}
            <PortfolioEditor
              data={portfolioData}
              onChange={handleDataChange}
              activeSection={activeSection}
              onSectionChange={(sec) => {
                setActiveSection(sec)
                const stepIdx = PORTFOLIO_STEPS.findIndex((s) => s.id === sec)
                if (stepIdx !== -1) setActiveStepIndex(stepIdx)
              }}
            />
          </div>
        </div>

        {/* Right Column: Live Portfolio Preview Frame */}
        <div
          className={`w-full lg:w-[52%] xl:w-[55%] bg-[#F1F5F9] lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] ${
            mobileView === 'editor' ? 'hidden lg:flex flex-col' : 'flex flex-col'
          }`}
        >
          <PortfolioPreviewFrame
            data={portfolioData}
            onChangeTheme={handleChangeTheme}
            onOpenPublicView={() => onViewPublic?.()}
          />
        </div>
      </main>

      {/* Resume Import Modal */}
      <ResumeImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        currentPortfolio={portfolioData}
        onConfirmImport={handleConfirmImport}
      />

      {draft.conflict && (
        <DraftConflictDialog
          kind="portfolio"
          localTime={draft.conflict.localTime}
          accountTime={draft.conflict.row.updated_at}
          onChoose={draft.resolveConflict}
        />
      )}

      {isResetConfirmOpen && (
        <ConfirmDialog
          title="Clear this portfolio?"
          confirmLabel="Clear portfolio"
          danger
          onConfirm={handleConfirmClearAll}
          onCancel={() => setIsResetConfirmOpen(false)}
        >
          Everything you entered will be removed, here and in your account
          {isPublished ? ', and your live page will be empty' : ''}. This cannot be undone.
        </ConfirmDialog>
      )}

      {isSampleConfirmOpen && (
        <ConfirmDialog
          title="Replace your portfolio with the sample?"
          confirmLabel="Load sample"
          danger
          onConfirm={loadSample}
          onCancel={() => setIsSampleConfirmOpen(false)}
        >
          The sample takes the place of what you have written
          {isPublished ? ', on your live page too' : ''}. This cannot be undone.
        </ConfirmDialog>
      )}

      {/* Portfolio Completion & Publishing Modal */}
      {isCompletionModalOpen && (
        <PortfolioCompletionModal
          draft={draft}
          onClose={() => setIsCompletionModalOpen(false)}
          onPreview={() => onViewPublic?.()}
        />
      )}

      {/* Premium Upgrade Modal for Pro Portfolio Themes */}
      <PremiumUpgradeModal
        isOpen={upgradeModal.isOpen}
        itemType="portfolio_theme"
        itemId={upgradeModal.itemId}
        isOwned={isThemeUnlocked(upgradeModal.itemId)}
        onClose={() => setUpgradeModal((prev) => ({ ...prev, isOpen: false }))}
        onApplyOwned={() => {
          handleDataChange({
            ...portfolioData,
            theme: upgradeModal.itemId,
          })
          setUpgradeModal((prev) => ({ ...prev, isOpen: false }))
        }}
        onProceedToCheckout={(productId, pricePaise, title, couponCode) => {
          setUpgradeModal((prev) => ({ ...prev, isOpen: false }))
          setCheckoutModal({
            isOpen: true,
            productId,
            productTitle: title,
            pricePaise,
            couponCode,
            autoLaunchCashfree: true,
            targetTheme: upgradeModal.itemId,
          })
        }}
      />

      {/* UPI Checkout Modal for Pro Portfolio Themes */}
      <CheckoutModal
        isOpen={checkoutModal.isOpen}
        productId={checkoutModal.productId}
        productTitle={checkoutModal.productTitle}
        productCategory={checkoutModal.productId.startsWith('pro-all-access') ? 'bundle' : 'portfolio_theme'}
        pricePaise={checkoutModal.pricePaise}
        initialCouponCode={checkoutModal.couponCode}
        autoLaunchCashfree={checkoutModal.autoLaunchCashfree}
        onClose={() => setCheckoutModal((prev) => ({ ...prev, isOpen: false }))}
        onSuccess={async () => {
          await refreshEntitlements()
          if (checkoutModal.targetTheme) {
            handleDataChange({
              ...portfolioData,
              theme: checkoutModal.targetTheme,
            })
            setUnlockedSuccessMsg(`Premium Theme Unlocked! Your portfolio is now active in ${checkoutModal.productTitle}.`)
            setTimeout(() => setUnlockedSuccessMsg(null), 6000)
          }
        }}
      />
    </div>
  )
}

export default PortfolioPage
