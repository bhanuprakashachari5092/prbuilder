import React, { useState, useEffect } from 'react'
import type { ResumeData, ResumeTemplateId } from './types.ts'
import { completeResume, loadResumeDraft, resumeHasContent, saveResumeDraft } from './storage.ts'
import { SAMPLE_RESUME_DATA, DEFAULT_EMPTY_RESUME } from './sampleData.ts'
import { ResumeToolbar } from './components/ResumeToolbar.tsx'
import { ResumeValidationBar } from './components/ResumeValidationBar.tsx'
import { ResumeEditor, type AccordionSection } from './components/ResumeEditor.tsx'
import { ResumePreview } from './components/ResumePreview.tsx'
import { PdfInstructionsModal } from './components/PdfInstructionsModal.tsx'
import { GuidedStepperBar, type StepItem } from '../../components/ui/GuidedStepperBar.tsx'
import { CheckoutModal } from '../../components/payment/CheckoutModal.tsx'
import { PremiumUpgradeModal } from '../../components/payment/PremiumUpgradeModal.tsx'
import { useAuth } from '../../app/providers/AuthContext.tsx'
import { useEntitlements } from '../../hooks/useEntitlements.ts'
import { useAccountDraft, type DraftSource } from '../../hooks/useAccountDraft.ts'
import { resumeService, type ResumeRow } from '../../services/resumeService.ts'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.tsx'
import { DraftConflictDialog } from '../../components/auth/DraftConflictDialog.tsx'
import { FlyingPapers } from '../../components/brand/FlyingPapers.tsx'
import { useSteadyLoading } from '../../hooks/useSteadyLoading.ts'
import { ResumePricingSection } from './components/ResumePricingSection.tsx'
import { X, CheckCircle2 } from 'lucide-react'

export interface ResumeProps {
  onBack?: () => void
}

const RESUME_SOURCE: DraftSource<ResumeData, ResumeRow> = {
  empty: DEFAULT_EMPTY_RESUME,
  readLocal: () => {
    const { data, exists } = loadResumeDraft()
    return exists ? data : null
  },
  writeLocal: saveResumeDraft,
  fetchCloud: resumeService.getUserResume,
  saveCloud: resumeService.saveUserResume,
  fromRow: (row) => (row.resume_data ? completeResume(row.resume_data as unknown as ResumeData) : null),
  hasContent: resumeHasContent,
}

export const Resume: React.FC<ResumeProps> = ({ onBack }) => {
  const { user, profile, isConfigured } = useAuth()
  const entitlements = useEntitlements()
  const { isTemplateUnlocked, refreshEntitlements } = entitlements

  const draft = useAccountDraft(RESUME_SOURCE, isConfigured ? user?.id : undefined)
  const isOpening = useSteadyLoading(draft.isLoading)
  const { data: resumeData, change: handleDataChange, prefill } = draft

  const [isPricingOpen, setIsPricingOpen] = useState(false)
  const [isStyleOpen, setIsStyleOpen] = useState(false)
  const [isSampleConfirmOpen, setIsSampleConfirmOpen] = useState(false)
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor')
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false)
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false)
  const [unlockedSuccessMsg, setUnlockedSuccessMsg] = useState<string | null>(null)
  const [upgradeModal, setUpgradeModal] = useState<{
    isOpen: boolean
    itemId: ResumeTemplateId
  }>({
    isOpen: false,
    itemId: 'modern-professional',
  })
  const [checkoutModal, setCheckoutModal] = useState<{
    isOpen: boolean
    productId: string
    productTitle: string
    pricePaise: number
    couponCode?: string
    autoLaunchCashfree?: boolean
    targetTemplate?: ResumeTemplateId
  }>({
    isOpen: false,
    productId: '',
    productTitle: '',
    pricePaise: 19900,
  })

  // 10-Step Guided Resume Builder Workflow
  const RESUME_STEPS: StepItem[] = [
    { id: 'personal', label: 'Personal Details', shortLabel: 'Personal' },
    { id: 'summary', label: 'Professional Summary', shortLabel: 'Summary' },
    { id: 'education', label: 'Education', shortLabel: 'Education' },
    { id: 'experience', label: 'Work Experience', shortLabel: 'Experience' },
    { id: 'projects', label: 'Projects', shortLabel: 'Projects' },
    { id: 'skills', label: 'Core Skills', shortLabel: 'Skills' },
    { id: 'certifications', label: 'Certifications & Honors', shortLabel: 'Certs' },
    { id: 'template', label: 'Template Selection', shortLabel: 'Template' },
    { id: 'customization', label: 'Design Customization', shortLabel: 'Design' },
    { id: 'export', label: 'Final Preview & Export', shortLabel: 'Export' },
  ]

  const [activeStepIndex, setActiveStepIndex] = useState<number>(0)
  const [activeSection, setActiveSection] = useState<AccordionSection>('personal')

  const handleStepClick = (index: number) => {
    setActiveStepIndex(index)
    const step = RESUME_STEPS[index]
    if (!step) return

    if (
      ['personal', 'summary', 'education', 'experience', 'projects', 'skills', 'certifications'].includes(
        step.id,
      )
    ) {
      setActiveSection(step.id as AccordionSection)
      setMobileView('editor')
      setIsPricingOpen(false)
    } else if (step.id === 'template') {
      setIsPricingOpen(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (step.id === 'customization') {
      setIsPricingOpen(false)
      setIsStyleOpen(true)
    } else if (step.id === 'export') {
      setMobileView('preview')
      setIsPrintModalOpen(true)
    }
  }

  const handleNextStep = () => {
    if (activeStepIndex < RESUME_STEPS.length - 1) {
      handleStepClick(activeStepIndex + 1)
    }
  }

  const handlePrevStep = () => {
    if (activeStepIndex > 0) {
      handleStepClick(activeStepIndex - 1)
    }
  }

  const stepsWithCompletion: StepItem[] = RESUME_STEPS.map((step: StepItem) => {
    let isCompleted = false
    if (step.id === 'personal') {
      isCompleted = Boolean(resumeData.personalInfo.fullName && resumeData.personalInfo.email)
    } else if (step.id === 'summary') {
      isCompleted = Boolean(resumeData.personalInfo.summary && resumeData.personalInfo.summary.trim().length > 15)
    } else if (step.id === 'education') {
      isCompleted = resumeData.education.length > 0 && Boolean(resumeData.education[0]?.institution)
    } else if (step.id === 'experience') {
      isCompleted = resumeData.experience.length > 0
    } else if (step.id === 'projects') {
      isCompleted = resumeData.projects.length > 0
    } else if (step.id === 'skills') {
      isCompleted =
        (resumeData.skills.languages.length +
          resumeData.skills.frameworks.length +
          resumeData.skills.tools.length) >
        0
    } else if (step.id === 'certifications') {
      isCompleted =
        resumeData.certifications.length > 0 ||
        (resumeData.additional?.achievements?.length || 0) > 0
    } else if (step.id === 'template') {
      isCompleted = Boolean(resumeData.template)
    } else if (step.id === 'customization') {
      isCompleted = true
    } else if (step.id === 'export') {
      isCompleted = false
    }
    return { ...step, isCompleted }
  })

  const accountName =
    profile?.display_name?.trim() || user?.user_metadata?.full_name?.trim() || user?.user_metadata?.name?.trim() || ''
  const accountEmail = user?.email?.trim() || ''

  // Start a new resume with the name and email we already know
  useEffect(() => {
    if (draft.isLoading) return
    const { fullName, email } = resumeData.personalInfo
    const name = fullName.trim() && fullName !== SAMPLE_RESUME_DATA.personalInfo.fullName ? fullName : accountName || fullName
    const mail = email.trim() && email !== SAMPLE_RESUME_DATA.personalInfo.email ? email : accountEmail || email
    if (name === fullName && mail === email) return
    prefill({ ...resumeData, personalInfo: { ...resumeData.personalInfo, fullName: name, email: mail } })
    // Only when the draft or the account details arrive, so a cleared field stays cleared while typing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.isLoading, accountName, accountEmail])

  // Template switch (preserves all data; gates Pro templates behind PremiumUpgradeModal)
  const handleChangeTemplate = (template: ResumeTemplateId) => {
    if (!isTemplateUnlocked(template)) {
      setUpgradeModal({
        isOpen: true,
        itemId: template,
      })
      return
    }
    handleDataChange({
      ...resumeData,
      template,
    })
  }

  // Title edit
  const handleChangeTitle = (title: string) => {
    handleDataChange({
      ...resumeData,
      title,
    })
  }

  const loadSample = () => {
    setIsSampleConfirmOpen(false)
    handleDataChange({
      ...SAMPLE_RESUME_DATA,
      personalInfo: {
        ...SAMPLE_RESUME_DATA.personalInfo,
        fullName: accountName || SAMPLE_RESUME_DATA.personalInfo.fullName,
        email: accountEmail || SAMPLE_RESUME_DATA.personalInfo.email,
      },
    })
  }

  const handleConfirmClearAll = () => {
    setIsResetConfirmOpen(false)
    handleDataChange({
      ...DEFAULT_EMPTY_RESUME,
      personalInfo: { ...DEFAULT_EMPTY_RESUME.personalInfo, fullName: accountName, email: accountEmail },
    })
  }

  // PDF Print trigger with sanitized candidate title
  const handleConfirmPrint = () => {
    const candidateName =
      profile?.display_name?.trim() ||
      user?.user_metadata?.full_name?.trim() ||
      user?.user_metadata?.name?.trim() ||
      resumeData.personalInfo?.fullName?.trim() ||
      'resume'
    const targetDocTitle = `${candidateName.replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'resume'}-resume`
    const originalTitle = document.title
    document.title = targetDocTitle
    setTimeout(() => {
      window.print()
      setTimeout(() => {
        document.title = originalTitle
      }, 1000)
    }, 120)
  }

  if (isOpening) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#DCE9FF]" role="status">
        <div className="w-full">
          <FlyingPapers />
          <p className="mt-6 text-center text-base font-medium text-[#334155]">Opening your resume...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#111827] flex flex-col resume-workspace-container">
      {/* Header Toolbar */}
      <ResumeToolbar
        data={resumeData}
        onChangeTitle={handleChangeTitle}
        onChangeTemplate={handleChangeTemplate}
        isTemplateUnlocked={isTemplateUnlocked}
        onSaveDraft={draft.saveNow}
        saveState={draft.saveState}
        saveText={draft.saveText}
        isStyleOpen={isStyleOpen}
        onStyleOpenChange={setIsStyleOpen}
        onLoadSample={() => (resumeHasContent(resumeData) ? setIsSampleConfirmOpen(true) : loadSample())}
        onClearAll={() => setIsResetConfirmOpen(true)}
        onBack={onBack}
        mobileView={mobileView}
        onToggleMobileView={setMobileView}
        onChangeCustomization={(customization) =>
          handleDataChange({
            ...resumeData,
            customization,
          })
        }
      />

      {/* Unlocked Entitlement Success Feedback Banner */}
      {unlockedSuccessMsg && (
        <div className="no-print bg-emerald-700 text-white px-4 py-2.5 flex items-center justify-between text-xs font-semibold shadow-md animate-in slide-in-from-top-2 duration-200">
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

      {/* Top Pricing & Templates Section */}
      <ResumePricingSection
        isExpanded={isPricingOpen}
        onExpandedChange={setIsPricingOpen}
        className="no-print"
        currentTemplate={resumeData.template}
        onSelectTemplate={handleChangeTemplate}
        entitlements={entitlements}
        onProceedToCheckout={(productId, amountPaise, title, couponCode) => {
          setCheckoutModal({
            isOpen: true,
            productId,
            productTitle: title,
            pricePaise: amountPaise,
            couponCode,
            autoLaunchCashfree: true,
            targetTemplate: productId.includes('template')
              ? (productId.replace('pro-template-', '') as ResumeTemplateId)
              : undefined,
          })
        }}
      />

      {/* Split Workspace Layout */}
      <main className="flex-1 flex flex-col lg:flex-row lg:items-start">
        {/* Left Column: Form Editor */}
        <div
          className={`resume-editor-panel w-full lg:w-[48%] xl:w-[45%] flex flex-col border-r border-[#E2E8F0] bg-white no-print ${
            mobileView === 'preview' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div>
            {/* Field Validation & ATS Completeness Progress */}
            <ResumeValidationBar data={resumeData} />

            {/* Interactive Section Forms */}
            <ResumeEditor
              data={resumeData}
              onChange={handleDataChange}
              activeSection={activeSection}
              onSectionChange={(sec: AccordionSection) => {
                setActiveSection(sec)
                const stepIdx = RESUME_STEPS.findIndex((s: StepItem) => s.id === sec)
                if (stepIdx !== -1) setActiveStepIndex(stepIdx)
              }}
            />
          </div>
        </div>

        {/* Right Column: Live A4 Preview */}
        <div
          className={`resume-preview-panel w-full lg:w-[52%] xl:w-[55%] bg-[#F1F5F9] flex flex-col lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] ${
            mobileView === 'editor' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <ResumePreview data={resumeData} />
        </div>
      </main>

      {/* Export PDF Guidance Modal */}
      <PdfInstructionsModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        onConfirmPrint={handleConfirmPrint}
      />

      {isResetConfirmOpen && (
        <ConfirmDialog
          title="Clear this resume?"
          confirmLabel="Clear resume"
          danger
          onConfirm={handleConfirmClearAll}
          onCancel={() => setIsResetConfirmOpen(false)}
        >
          Everything you entered will be removed, here and in your account. This cannot be undone.
        </ConfirmDialog>
      )}

      {isSampleConfirmOpen && (
        <ConfirmDialog
          title="Replace your resume with the sample?"
          confirmLabel="Load sample"
          danger
          onConfirm={loadSample}
          onCancel={() => setIsSampleConfirmOpen(false)}
        >
          The sample takes the place of what you have written. This cannot be undone.
        </ConfirmDialog>
      )}

      {draft.conflict && (
        <DraftConflictDialog
          kind="resume"
          localTime={draft.conflict.localTime}
          accountTime={draft.conflict.row.updated_at}
          onChoose={draft.resolveConflict}
        />
      )}

      {/* Premium Upgrade Modal (Comparison, Benefits & Server Price) */}
      <PremiumUpgradeModal
        isOpen={upgradeModal.isOpen}
        itemType="resume_template"
        itemId={upgradeModal.itemId}
        isOwned={isTemplateUnlocked(upgradeModal.itemId)}
        onClose={() => setUpgradeModal((prev) => ({ ...prev, isOpen: false }))}
        onApplyOwned={() => {
          handleDataChange({
            ...resumeData,
            template: upgradeModal.itemId,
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
            targetTemplate: upgradeModal.itemId,
          })
        }}
      />

      {/* UPI Checkout Modal for Pro Resume Templates */}
      <CheckoutModal
        isOpen={checkoutModal.isOpen}
        productId={checkoutModal.productId}
        productTitle={checkoutModal.productTitle}
        productCategory={checkoutModal.productId.startsWith('pro-all-access') ? 'bundle' : 'resume_template'}
        pricePaise={checkoutModal.pricePaise}
        initialCouponCode={checkoutModal.couponCode}
        autoLaunchCashfree={checkoutModal.autoLaunchCashfree}
        onClose={() => setCheckoutModal((prev) => ({ ...prev, isOpen: false }))}
        onSuccess={async () => {
          await refreshEntitlements()
          if (checkoutModal.targetTemplate) {
            handleDataChange({
              ...resumeData,
              template: checkoutModal.targetTemplate,
            })
            setUnlockedSuccessMsg(`Premium Template Unlocked! Your resume is now active in ${checkoutModal.productTitle}.`)
            setTimeout(() => setUnlockedSuccessMsg(null), 6000)
          }
        }}
      />
    </div>
  )
}

export default Resume
