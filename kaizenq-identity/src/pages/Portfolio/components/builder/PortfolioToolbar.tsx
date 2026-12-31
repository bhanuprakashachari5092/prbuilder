import React from 'react'
import { ExternalLink, FileDown, FileText, FolderDown, Globe, RotateCcw, Save } from 'lucide-react'
import {
  BuilderToolbar,
  DesignChoice,
  DesignColor,
  Picker,
  type BuilderToolbarProps,
} from '../../../../components/builder/BuilderToolbar.tsx'
import { Button } from '../../../../components/ui/Button.tsx'
import { usePricingCatalog } from '../../../../hooks/usePricingCatalog.ts'
import type { PortfolioCustomization, PortfolioData, PortfolioThemeId } from '../../types.ts'

export interface PortfolioToolbarProps
  extends Pick<BuilderToolbarProps, 'onBack' | 'saveState' | 'saveText' | 'mobileView'> {
  data: PortfolioData
  onChangeSlug: (slug: string) => void
  onChangeTheme: (theme: PortfolioThemeId) => void
  isThemeUnlocked: (id: PortfolioThemeId) => boolean
  onSaveDraft: () => void
  /** Set while the portfolio is live. The live link changes only by publishing again. */
  publishedSlug?: string | null
  isStyleOpen: boolean
  onStyleOpenChange: (open: boolean) => void
  onLoadSample: () => void
  onClearAll: () => void
  onOpenImportModal: () => void
  onViewPublic: () => void
  onOpenCompletionModal: () => void
  onToggleMobileView: (view: 'editor' | 'preview') => void
  onChangeCustomization: (customization: PortfolioCustomization) => void
}

const THEMES: { id: PortfolioThemeId; name: string }[] = [
  { id: 'developer', name: 'Developer' },
  { id: 'minimal', name: 'Minimal' },
  { id: 'midnight', name: 'Midnight' },
  { id: 'creative', name: 'Creative Studio' },
  { id: 'modern', name: 'Modern Clean' },
]

export const PortfolioToolbar: React.FC<PortfolioToolbarProps> = ({
  data,
  onChangeSlug,
  onChangeTheme,
  isThemeUnlocked,
  onSaveDraft,
  publishedSlug,
  isStyleOpen,
  onStyleOpenChange,
  onLoadSample,
  onClearAll,
  onOpenImportModal,
  onViewPublic,
  onOpenCompletionModal,
  onToggleMobileView,
  onChangeCustomization,
  ...bar
}) => {
  const catalog = usePricingCatalog()
  const style = data.customization
  const set = (change: PortfolioCustomization) => onChangeCustomization({ ...style, ...change })

  return (
    <BuilderToolbar
      {...bar}
      onSave={onSaveDraft}
      onMobileViewChange={onToggleMobileView}
      isDesignOpen={isStyleOpen}
      onDesignOpenChange={onStyleOpenChange}
      title={
        publishedSlug ? (
          <p className="truncate text-sm font-semibold">
            <span className="font-medium text-[#475569]">Live at </span>/p/{publishedSlug}
          </p>
        ) : (
          <label className="flex items-center text-base">
            <span className="text-[#475569]">/p/</span>
            <input
              type="text"
              value={data.profile.slug}
              onChange={(e) => onChangeSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              placeholder="your-name"
              aria-label="Portfolio link"
              className="min-w-0 flex-1 max-w-64 px-1 rounded-md bg-transparent font-bold truncate hover:bg-[#F1F5F9] focus:bg-white focus:outline-2 focus:outline-[#2563EB]"
            />
          </label>
        )
      }
      picker={
        <Picker
          label="Theme"
          value={data.theme || 'modern'}
          onChange={onChangeTheme}
          options={THEMES.map((t) => ({
            id: t.id,
            name: isThemeUnlocked(t.id) ? t.name : `${t.name} (Pro, ${catalog.getThemePrice(t.id).formatted})`,
          }))}
        />
      }
      design={
        <>
          <DesignColor
            value={style?.accentColor || '#10B981'}
            onChange={(accentColor) => set({ accentColor })}
            colors={[
              { name: 'Green', hex: '#10B981' },
              { name: 'Blue', hex: '#2563EB' },
              { name: 'Cyan', hex: '#06B6D4' },
              { name: 'Violet', hex: '#8B5CF6' },
              { name: 'Amber', hex: '#F59E0B' },
              { name: 'Rose', hex: '#F43F5E' },
            ]}
          />
          <DesignChoice
            label="Spacing"
            value={style?.layoutDensity || 'normal'}
            onChange={(layoutDensity) => set({ layoutDensity })}
            options={[
              { id: 'compact', name: 'Compact' },
              { id: 'normal', name: 'Normal' },
              { id: 'relaxed', name: 'Relaxed' },
            ]}
          />
          <label className="flex items-center justify-between text-sm font-semibold text-[#1E293B] cursor-pointer">
            Animations
            <input
              type="checkbox"
              checked={style?.animationsEnabled !== false}
              onChange={(e) => set({ animationsEnabled: e.target.checked })}
              className="w-5 h-5 accent-[#2563EB] cursor-pointer"
            />
          </label>
        </>
      }
      actions={[
        { label: 'Open full preview', icon: ExternalLink, onClick: onViewPublic },
        { label: 'Copy from my resume', icon: FileDown, onClick: onOpenImportModal },
        { label: 'Download website (ZIP)', icon: FolderDown, onClick: onOpenCompletionModal },
        { label: 'Save now', icon: Save, onClick: onSaveDraft },
        { label: 'Fill with a sample', icon: FileText, onClick: onLoadSample },
        { label: 'Clear everything', icon: RotateCcw, onClick: onClearAll, danger: true },
      ]}
      primary={
        <Button onClick={onOpenCompletionModal} leftIcon={<Globe className="w-4 h-4" />} className="h-10">
          {publishedSlug ? 'Share' : 'Publish'}
        </Button>
      }
    />
  )
}

export default PortfolioToolbar
