import React, { useEffect, useRef } from 'react'
import { Button } from './Button.tsx'
import { cn } from '../../lib/utils.ts'

export interface ConfirmDialogProps {
  title: string
  children: React.ReactNode
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
  danger?: boolean
  isLoading?: boolean
}

/** Asks before something that cannot be undone. Render it only while it is needed. */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  title,
  children,
  confirmLabel,
  onConfirm,
  onCancel,
  danger = false,
  isLoading = false,
}) => {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
      aria-labelledby="confirm-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white p-6 sm:p-8 text-[#111827] shadow-2xl backdrop:bg-[#0B1433]/50"
    >
      <h2 id="confirm-title" className="text-xl font-bold tracking-tight">
        {title}
      </h2>
      <div className="mt-3 text-base leading-relaxed text-[#475569]">{children}</div>
      <div className="mt-7 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
        <Button variant="secondary" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          isLoading={isLoading}
          className={cn(danger && 'bg-[#BE123C] hover:bg-[#9F1239] active:bg-[#881337]')}
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}

export default ConfirmDialog
