import React, { useState } from 'react'
import { ArrowLeft, Monitor, Smartphone, Tablet } from 'lucide-react'
import { PortfolioDownloadButton } from '../../../../components/download/PortfolioDownloadButton.tsx'
import { Button } from '../../../../components/ui/Button.tsx'
import { cn } from '../../../../lib/utils.ts'
import { loadPortfolioDraft, portfolioHasContent } from '../../storage.ts'
import { PublicPortfolioView } from '../public/PublicPortfolioView.tsx'

export interface LocalPortfolioPreviewPageProps {
  onBackToEditor: () => void
  onBackToDashboard: () => void
}

const DEVICES = [
  { id: 'desktop', label: 'Desktop view', icon: Monitor, width: 'w-full' },
  { id: 'tablet', label: 'Tablet view', icon: Tablet, width: 'w-full max-w-[768px]' },
  { id: 'mobile', label: 'Phone view', icon: Smartphone, width: 'w-full max-w-[390px]' },
] as const

/** The whole portfolio as visitors will see it, before it is published. */
export const LocalPortfolioPreviewPage: React.FC<LocalPortfolioPreviewPageProps> = ({
  onBackToEditor,
  onBackToDashboard,
}) => {
  const [data] = useState(() => loadPortfolioDraft().data)
  const [device, setDevice] = useState<(typeof DEVICES)[number]>(DEVICES[0])

  return (
    <div className="min-h-screen bg-[#EEF3FB] flex flex-col text-[#111827]">
      <header className="sticky top-0 z-40 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={onBackToEditor} leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Editor
          </Button>
          <Button variant="ghost" onClick={onBackToDashboard} className="hidden sm:inline-flex">
            Dashboard
          </Button>
        </div>
        <p className="hidden lg:block text-sm text-[#475569]">Preview. Only you can see this page.</p>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1 rounded-xl bg-[#EEF3FB] p-1">
            {DEVICES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDevice(d)}
                aria-label={d.label}
                aria-pressed={device.id === d.id}
                className={cn(
                  'grid h-9 w-10 place-items-center rounded-lg transition-colors cursor-pointer',
                  device.id === d.id ? 'bg-white text-[#2563EB]' : 'text-[#475569] hover:text-[#111827]',
                )}
              >
                <d.icon className="w-4 h-4" />
              </button>
            ))}
          </div>
          <PortfolioDownloadButton data={data} variant="primary" size="md" label="Download ZIP" />
        </div>
      </header>

      <div className="flex-1 p-3 sm:p-8 flex justify-center items-start">
        {portfolioHasContent(data) ? (
          <div className={cn(device.width, 'rounded-2xl overflow-hidden bg-white ring-1 ring-[#D5DFEE]')}>
            <PublicPortfolioView data={data} isPreviewMode />
          </div>
        ) : (
          <div className="mt-16 max-w-md text-center">
            <h1 className="text-2xl font-bold tracking-tight">Nothing to preview yet</h1>
            <p className="mt-2 mb-6 text-base text-[#475569]">Add your name, job title and a project first.</p>
            <Button size="lg" onClick={onBackToEditor}>
              Open the editor
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default LocalPortfolioPreviewPage
