import React from 'react'
import { Navbar } from './Navbar.tsx'
import { Footer } from './Footer.tsx'
import { cn } from '../../lib/utils.ts'

export interface PageContainerProps {
  children: React.ReactNode
  className?: string
  onOpenAuth?: (mode?: 'signin' | 'signup') => void
  onOpenBuilder?: () => void
  /** Lets the first section run underneath the navbar. */
  fullBleedTop?: boolean
}

export const PageContainer: React.FC<PageContainerProps> = ({
  children,
  className,
  onOpenAuth,
  onOpenBuilder,
  fullBleedTop = false,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#111827] selection:bg-[#EFF6FF] selection:text-[#2563EB] relative overflow-x-clip">
      {/* Background Subtle Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1400px] max-w-full h-[640px] bg-[radial-gradient(closest-side,rgba(219,234,254,0.6),transparent)]" />
        <div className="absolute inset-0 grid-bg-pattern opacity-10" />
      </div>

      {/* Top Fixed Navbar */}
      <Navbar
        onOpenAuth={onOpenAuth}
        onOpenBuilder={onOpenBuilder}
      />

      {/* Main Content Area — Full bleed top on the landing page */}
      <main className={cn('flex-1 relative z-10', !fullBleedTop && 'pt-20 sm:pt-24', className)}>
        {children}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}

export default PageContainer
