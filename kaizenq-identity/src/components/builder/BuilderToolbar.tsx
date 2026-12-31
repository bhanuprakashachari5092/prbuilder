import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, CloudOff, Ellipsis, Eye, LoaderCircle, Pencil, SlidersHorizontal, type LucideIcon } from 'lucide-react'
import type { SaveState } from '../../hooks/useAccountDraft.ts'
import { cn } from '../../lib/utils.ts'

export interface ToolbarAction {
  label: string
  icon: LucideIcon
  onClick: () => void
  danger?: boolean
}

export interface BuilderToolbarProps {
  onBack?: () => void
  /** The resume name or the portfolio link. */
  title: React.ReactNode
  saveState: SaveState
  saveText: string
  onSave: () => void
  mobileView: 'editor' | 'preview'
  onMobileViewChange: (view: 'editor' | 'preview') => void
  /** Template or theme picker. */
  picker: React.ReactNode
  design: React.ReactNode
  isDesignOpen: boolean
  onDesignOpenChange: (open: boolean) => void
  actions: ToolbarAction[]
  primary: React.ReactNode
}

function useClickOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])
  return ref
}

const ICON_BUTTON =
  'grid place-items-center w-10 h-10 shrink-0 rounded-xl text-[#334155] hover:bg-[#EEF3FB] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB]'

const SaveStatus: React.FC<Pick<BuilderToolbarProps, 'saveState' | 'saveText' | 'onSave'>> = ({
  saveState,
  saveText,
  onSave,
}) => {
  if (saveState === 'offline' || saveState === 'error') {
    return (
      <span role="status" className="flex items-center gap-1.5 text-[13px] text-[#9F1239]">
        <CloudOff className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:block truncate">{saveText}</span>
        <button onClick={onSave} className="shrink-0 font-semibold underline underline-offset-2 cursor-pointer">
          <span className="hidden sm:inline">Try again</span>
          <span className="sm:hidden">Retry</span>
        </button>
      </span>
    )
  }
  const Icon = saveState === 'saving' ? LoaderCircle : Check
  return (
    <span role="status" className="flex items-center gap-1.5 text-[13px] text-[#475569]">
      <Icon className={cn('w-3.5 h-3.5 shrink-0', saveState === 'saving' ? 'animate-spin' : 'text-emerald-700')} />
      <span className="hidden sm:block truncate">{saveText || 'Changes save on their own'}</span>
      <span className="sm:hidden">{saveState === 'saving' ? 'Saving' : 'Saved'}</span>
    </span>
  )
}

/** The bar at the top of both builders. */
export const BuilderToolbar: React.FC<BuilderToolbarProps> = ({
  onBack,
  title,
  saveState,
  saveText,
  onSave,
  mobileView,
  onMobileViewChange,
  picker,
  design,
  isDesignOpen,
  onDesignOpenChange,
  actions,
  primary,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuRef = useClickOutside(isMenuOpen, () => setIsMenuOpen(false))
  const designRef = useClickOutside(isDesignOpen, () => onDesignOpenChange(false))

  return (
    <header className="no-print sticky top-0 z-30 bg-white border-b border-[#E2E8F0] text-[#111827]">
      <div className="h-14 px-3 sm:px-4 flex items-center gap-2 sm:gap-3">
        {onBack && (
          <button onClick={onBack} aria-label="Back to dashboard" className={ICON_BUTTON}>
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div className="flex-1 min-w-0">
          <div className="hidden sm:block">{title}</div>
          <SaveStatus saveState={saveState} saveText={saveText} onSave={onSave} />
        </div>

        <div className="hidden md:block">{picker}</div>

        <div className="relative" ref={designRef}>
          <button
            onClick={() => onDesignOpenChange(!isDesignOpen)}
            aria-expanded={isDesignOpen}
            aria-label="Design"
            className={cn(
              'h-10 px-3 inline-flex items-center gap-2 rounded-xl text-sm font-medium text-[#334155] hover:bg-[#EEF3FB] transition-colors cursor-pointer',
              isDesignOpen && 'bg-[#EEF3FB]',
            )}
          >
            <SlidersHorizontal className="w-4.5 h-4.5" />
            <span className="hidden xl:inline">Design</span>
          </button>
          {isDesignOpen && (
            <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-[3.75rem] sm:top-12 sm:w-80 rounded-2xl bg-white p-5 shadow-[0_24px_60px_-12px_rgba(11,20,51,0.35)] ring-1 ring-[#E2E8F0] space-y-5">
              <div className="md:hidden">{picker}</div>
              {design}
            </div>
          )}
        </div>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-expanded={isMenuOpen}
            aria-label="More actions"
            className={ICON_BUTTON}
          >
            <Ellipsis className="w-5 h-5" />
          </button>
          {isMenuOpen && (
            <div className="absolute right-0 top-12 w-60 rounded-2xl bg-white p-2 shadow-[0_24px_60px_-12px_rgba(11,20,51,0.35)] ring-1 ring-[#E2E8F0]">
              {actions.map(({ label, icon: Icon, onClick, danger }) => (
                <button
                  key={label}
                  onClick={() => {
                    setIsMenuOpen(false)
                    onClick()
                  }}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-left cursor-pointer transition-colors',
                    danger ? 'text-[#BE123C] hover:bg-[#FFF1F2]' : 'text-[#1E293B] hover:bg-[#EEF3FB]',
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {primary}
      </div>

      <div className="lg:hidden grid grid-cols-2 border-t border-[#E2E8F0]">
        {(['editor', 'preview'] as const).map((view) => {
          const Icon = view === 'editor' ? Pencil : Eye
          return (
            <button
              key={view}
              onClick={() => onMobileViewChange(view)}
              aria-pressed={mobileView === view}
              className={cn(
                'h-11 inline-flex items-center justify-center gap-2 text-sm font-semibold border-b-2 cursor-pointer',
                mobileView === view ? 'border-[#2563EB] text-[#1D4ED8]' : 'border-transparent text-[#475569]',
              )}
            >
              <Icon className="w-4 h-4" />
              {view === 'editor' ? 'Edit' : 'Preview'}
            </button>
          )
        })}
      </div>
    </header>
  )
}

export interface PickerProps<T extends string> {
  label: string
  value: T
  options: { id: T; name: string }[]
  onChange: (id: T) => void
}

export function Picker<T extends string>({ label, value, options, onChange }: PickerProps<T>) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      aria-label={label}
      className="w-full h-10 max-w-full md:max-w-56 rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm font-medium text-[#1E293B] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB]"
    >
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.name}
        </option>
      ))}
    </select>
  )
}

/** One question in the design panel, answered by picking a button. */
export function DesignChoice<T extends string>({ label, value, options, onChange }: PickerProps<T>) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-[#1E293B]">{label}</legend>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
            className={cn(
              'h-10 rounded-xl text-sm cursor-pointer transition-colors',
              value === o.id
                ? 'bg-[#DCE9FF] text-[#1E40AF] font-semibold'
                : 'bg-[#F4F7FC] text-[#334155] hover:bg-[#E8EEF8]',
            )}
          >
            {o.name}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export interface DesignColorProps {
  value: string
  colors: { name: string; hex: string }[]
  onChange: (hex: string) => void
}

export const DesignColor: React.FC<DesignColorProps> = ({ value, colors, onChange }) => (
  <fieldset>
    <legend className="text-sm font-semibold text-[#1E293B]">Accent colour</legend>
    <div className="mt-2 flex items-center gap-2">
      {colors.map((c) => (
        <button
          key={c.hex}
          type="button"
          aria-label={c.name}
          aria-pressed={value === c.hex}
          onClick={() => onChange(c.hex)}
          style={{ backgroundColor: c.hex }}
          className={cn('w-8 h-8 rounded-full cursor-pointer', value === c.hex && 'ring-2 ring-offset-2 ring-[#2563EB]')}
        />
      ))}
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Pick any colour"
        className="w-8 h-8 cursor-pointer rounded-lg"
      />
    </div>
  </fieldset>
)
