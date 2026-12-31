import React, { useState } from 'react'
import {
  Monitor,
  Tablet,
  Smartphone,
  ExternalLink,
} from 'lucide-react'
import { DeviceFrame } from '../../../../components/builder/DeviceFrame.tsx'
import type { PortfolioData, PortfolioThemeId } from '../../types.ts'
import { PublicPortfolioView } from '../public/PublicPortfolioView.tsx'

export interface PortfolioPreviewFrameProps {
  data: PortfolioData
  onChangeTheme: (theme: PortfolioThemeId) => void
  onOpenPublicView: () => void
}

type DeviceMode = 'desktop' | 'tablet' | 'mobile'

export const PortfolioPreviewFrame: React.FC<PortfolioPreviewFrameProps> = ({
  data,
  onChangeTheme,
  onOpenPublicView,
}) => {
  const [deviceMode, setDeviceMode] = useState<DeviceMode>(() => (window.innerWidth < 640 ? 'mobile' : 'desktop'))

  const pageWidth = { desktop: 1100, tablet: 768, mobile: 390 }[deviceMode]

  return (
    <div className="flex flex-col h-full bg-[#F1F5F9]">
      {/* Top Preview Control Bar */}
      <div className="bg-white border-b border-[#E2E8F0] px-4 py-1.5 flex items-center justify-between text-xs text-[#64748B] select-none">
        {/* Left: Device viewport toggles */}
        <div className="flex items-center gap-1 bg-[#F8FAFC] p-1 rounded-xl border border-[#E2E8F0]">
          <button
            onClick={() => setDeviceMode('desktop')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              deviceMode === 'desktop'
                ? 'bg-[#EFF6FF] text-[#2563EB] shadow-xs'
                : 'text-[#64748B] hover:text-[#111827]'
            }`}
            title="Desktop View (100%)"
            aria-label="Desktop preview"
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setDeviceMode('tablet')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              deviceMode === 'tablet'
                ? 'bg-[#EFF6FF] text-[#2563EB] shadow-xs'
                : 'text-[#64748B] hover:text-[#111827]'
            }`}
            title="Tablet View (768px)"
            aria-label="Tablet preview"
          >
            <Tablet className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setDeviceMode('mobile')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              deviceMode === 'mobile'
                ? 'bg-[#EFF6FF] text-[#2563EB] shadow-xs'
                : 'text-[#64748B] hover:text-[#111827]'
            }`}
            title="Mobile View (390px)"
            aria-label="Mobile preview"
          >
            <Smartphone className="w-3.5 h-3.5" />
          </button>
        </div>

        <div>
          {/* Open Dedicated Local Preview */}
          <button
            onClick={onOpenPublicView}
            className="p-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#111827] border border-[#E2E8F0] transition-colors cursor-pointer"
            title="Open Dedicated Local Preview Page"
            aria-label="Open local preview"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <DeviceFrame width={pageWidth} title="Portfolio preview">
        <PublicPortfolioView data={data} onToggleTheme={onChangeTheme} isPreviewMode />
      </DeviceFrame>
    </div>
  )
}

export default PortfolioPreviewFrame
