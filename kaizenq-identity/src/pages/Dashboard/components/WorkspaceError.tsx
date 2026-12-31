import React from 'react'
import { CloudOff } from 'lucide-react'
import { Button } from '../../../components/ui/Button.tsx'

/** Shown when saved work could not be read, so an empty page is never mistaken for lost work. */
export const WorkspaceError: React.FC<{ onRetry: () => void }> = ({ onRetry }) => (
  <div role="alert" className="rounded-2xl bg-white p-8 sm:p-10 ring-1 ring-[#E2E8F0]">
    <CloudOff className="w-7 h-7 text-[#BE123C]" />
    <h2 className="mt-4 text-base font-bold">We could not load your work</h2>
    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#475569]">
      Nothing is lost. Check your internet connection, then try again.
    </p>
    <Button className="mt-4" onClick={onRetry}>
      Try again
    </Button>
  </div>
)

export default WorkspaceError
