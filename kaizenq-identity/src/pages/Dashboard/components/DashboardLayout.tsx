import React, { useState } from 'react'
import { DashboardSidebar } from './DashboardSidebar.tsx'
import { DashboardHeader } from './DashboardHeader.tsx'
import { VerifyEmailBanner } from '../../../components/auth/VerifyEmailBanner.tsx'
import type { DashboardTab } from '../types.ts'

export interface DashboardLayoutProps {
  children: React.ReactNode
  activeTab: DashboardTab
  onSelectTab: (tab: DashboardTab) => void
  onExitToHome: () => void
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, activeTab, onSelectTab, onExitToHome }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#F6F9FE] text-[#111827]">
      <DashboardSidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        onExitToHome={onExitToHome}
        isOpenMobile={isMenuOpen}
        onCloseMobile={() => setIsMenuOpen(false)}
      />
      <div className="lg:pl-56">
        <DashboardHeader onOpenMenu={() => setIsMenuOpen(true)} onOpenProfile={() => onSelectTab('profile')} />
        <VerifyEmailBanner />
        <main className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-6 sm:py-8">{children}</main>
      </div>
    </div>
  )
}

export default DashboardLayout
