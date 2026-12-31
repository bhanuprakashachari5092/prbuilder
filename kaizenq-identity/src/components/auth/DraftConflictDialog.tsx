import React, { useEffect, useRef, useState } from 'react'
import { Button } from '../ui/Button.tsx'

export interface DraftConflictDialogProps {
  kind: 'resume' | 'portfolio'
  localTime: string
  accountTime: string
  onChoose: (keep: 'browser' | 'account') => Promise<void>
}

const when = (iso: string) =>
  new Date(iso).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

/** Shown when this browser holds edits that never reached the account. */
export const DraftConflictDialog: React.FC<DraftConflictDialogProps> = ({ kind, localTime, accountTime, onChoose }) => {
  const [busy, setBusy] = useState<'browser' | 'account' | null>(null)
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  const choose = (keep: 'browser' | 'account') => {
    setBusy(keep)
    onChoose(keep)
  }

  return (
    <dialog
      ref={ref}
      onCancel={(e) => e.preventDefault()}
      aria-labelledby="conflict-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl bg-white p-6 sm:p-8 text-[#111827] shadow-2xl backdrop:bg-[#0B1433]/50"
    >
      <h2 id="conflict-title" className="text-xl font-bold tracking-tight">
        Which {kind} do you want to keep?
      </h2>
      <p className="mt-3 text-base leading-relaxed text-[#475569]">
        This browser has newer edits that were not saved to your account. The other version will be replaced.
      </p>
      <div className="mt-6 space-y-3">
        <Button fullWidth size="lg" isLoading={busy === 'browser'} disabled={busy !== null} onClick={() => choose('browser')}>
          Keep my latest edits ({when(localTime)})
        </Button>
        <Button
          fullWidth
          size="lg"
          variant="secondary"
          isLoading={busy === 'account'}
          disabled={busy !== null}
          onClick={() => choose('account')}
        >
          Use the saved version ({when(accountTime)})
        </Button>
      </div>
    </dialog>
  )
}

export default DraftConflictDialog
