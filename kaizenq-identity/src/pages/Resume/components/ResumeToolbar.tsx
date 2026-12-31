import React from 'react'
import { FileText, RotateCcw, Save } from 'lucide-react'
import {
  BuilderToolbar,
  DesignChoice,
  DesignColor,
  Picker,
  type BuilderToolbarProps,
} from '../../../components/builder/BuilderToolbar.tsx'
import { ResumeDownloadButton } from '../../../components/download/ResumeDownloadButton.tsx'
import { usePricingCatalog } from '../../../hooks/usePricingCatalog.ts'
import type { ResumeCustomization, ResumeData, ResumeTemplateId } from '../types.ts'

export interface ResumeToolbarProps extends Pick<BuilderToolbarProps, 'onBack' | 'saveState' | 'saveText' | 'mobileView'> {
  data: ResumeData
  onChangeTitle: (title: string) => void
  onChangeTemplate: (template: ResumeTemplateId) => void
  isTemplateUnlocked: (id: ResumeTemplateId) => boolean
  onSaveDraft: () => void
  isStyleOpen: boolean
  onStyleOpenChange: (open: boolean) => void
  onLoadSample: () => void
  onClearAll: () => void
  onToggleMobileView: (view: 'editor' | 'preview') => void
  onChangeCustomization: (customization: ResumeCustomization) => void
}

const TEMPLATES: { id: ResumeTemplateId; name: string }[] = [
  { id: 'classic-ats', name: 'Classic ATS' },
  { id: 'minimal', name: 'Minimal Editorial' },
  { id: 'classic', name: 'Classic Executive' },
  { id: 'modern', name: 'Modern Balanced' },
  { id: 'modern-professional', name: 'Modern Professional' },
  { id: 'technical', name: 'Technical Developer' },
]

export const ResumeToolbar: React.FC<ResumeToolbarProps> = ({
  data,
  onChangeTitle,
  onChangeTemplate,
  isTemplateUnlocked,
  onSaveDraft,
  isStyleOpen,
  onStyleOpenChange,
  onLoadSample,
  onClearAll,
  onToggleMobileView,
  onChangeCustomization,
  ...bar
}) => {
  const catalog = usePricingCatalog()
  const style = data.customization
  const set = (change: ResumeCustomization) => onChangeCustomization({ ...style, ...change })

  return (
    <BuilderToolbar
      {...bar}
      onSave={onSaveDraft}
      onMobileViewChange={onToggleMobileView}
      isDesignOpen={isStyleOpen}
      onDesignOpenChange={onStyleOpenChange}
      title={
        <input
          type="text"
          value={data.title}
          onChange={(e) => onChangeTitle(e.target.value)}
          aria-label="Resume name"
          placeholder="Name this resume"
          className="block w-full max-w-sm -ml-1.5 px-1.5 rounded-md bg-transparent text-sm font-semibold truncate hover:bg-[#F1F5F9] focus:bg-white focus:outline-2 focus:outline-[#2563EB]"
        />
      }
      picker={
        <Picker
          label="Template"
          value={data.template}
          onChange={onChangeTemplate}
          options={TEMPLATES.map((t) => ({
            id: t.id,
            name: isTemplateUnlocked(t.id) ? t.name : `${t.name} (Pro, ${catalog.getTemplatePrice(t.id).formatted})`,
          }))}
        />
      }
      design={
        <>
          <DesignChoice
            label="Font"
            value={style?.fontFamily || (data.template === 'technical' ? 'mono' : 'sans')}
            onChange={(fontFamily) => set({ fontFamily })}
            options={[
              { id: 'sans', name: 'Sans' },
              { id: 'serif', name: 'Serif' },
              { id: 'mono', name: 'Mono' },
            ]}
          />
          <DesignColor
            value={style?.accentColor || '#0F172A'}
            onChange={(accentColor) => set({ accentColor })}
            colors={[
              { name: 'Slate', hex: '#0F172A' },
              { name: 'Navy', hex: '#1E3A8A' },
              { name: 'Blue', hex: '#2563EB' },
              { name: 'Green', hex: '#047857' },
              { name: 'Crimson', hex: '#991B1B' },
              { name: 'Violet', hex: '#7C3AED' },
            ]}
          />
          <DesignChoice
            label="Spacing"
            value={style?.spacing || 'normal'}
            onChange={(spacing) => set({ spacing })}
            options={[
              { id: 'compact', name: 'Compact' },
              { id: 'normal', name: 'Normal' },
              { id: 'relaxed', name: 'Relaxed' },
            ]}
          />
        </>
      }
      actions={[
        { label: 'Save now', icon: Save, onClick: onSaveDraft },
        { label: 'Fill with a sample', icon: FileText, onClick: onLoadSample },
        { label: 'Clear everything', icon: RotateCcw, onClick: onClearAll, danger: true },
      ]}
      primary={<ResumeDownloadButton data={data} size="md" label="Download" />}
    />
  )
}

export default ResumeToolbar
