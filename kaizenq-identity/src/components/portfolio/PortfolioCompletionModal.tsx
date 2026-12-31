import React, { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { PublishPanel, type PublishPanelProps } from './PublishPanel.tsx'

export interface PortfolioCompletionModalProps {
  draft: PublishPanelProps['draft']
  onClose: () => void
  onPreview: () => void
}

/** The publish page as a dialog over the builder. Render it only while it is needed. */
export const PortfolioCompletionModal: React.FC<PortfolioCompletionModalProps> = ({ draft, onClose, onPreview }) => {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        // A question opened from inside sends its own cancel through here
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
      aria-labelledby="completion-title"
      className="m-auto w-[calc(100%-1.5rem)] max-w-3xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#F6F9FE] p-5 sm:p-8 text-[#111827] shadow-2xl backdrop:bg-[#0B1433]/50"
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 id="completion-title" className="text-lg font-extrabold tracking-tight">
          Publish and share
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid h-11 w-11 place-items-center rounded-xl text-[#475569] hover:bg-[#E8EEF8] hover:text-[#111827] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <PublishPanel draft={draft} onOpenPreview={onPreview} onOpenEditor={onClose} />
    </dialog>
  )
}

export default PortfolioCompletionModal
