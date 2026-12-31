import React, { useEffect, useState } from 'react'
import { MailCheck } from 'lucide-react'
import { useAuth } from '../../app/providers/AuthContext.tsx'
import { authService } from '../../services/authService.ts'

/** Reminds people who signed up with a password to confirm their email address. */
export const VerifyEmailBanner: React.FC = () => {
  const { user, refreshUser } = useAuth()
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState<string | null>(null)
  const needed = Boolean(user && !user.emailVerified && user.app_metadata.provider === 'password')

  // The link opens in another tab, so check again when this one is looked at
  useEffect(() => {
    if (!needed) return
    window.addEventListener('focus', refreshUser)
    return () => window.removeEventListener('focus', refreshUser)
  }, [needed, refreshUser])

  if (!needed) return null

  const resend = async () => {
    setStatus('sending')
    const { error: sendError } = await authService.resendVerificationEmail()
    setError(sendError?.message ?? null)
    setStatus(sendError ? 'idle' : 'sent')
  }

  return (
    <div className="bg-[#EFF6FF] border-b border-[#BFDBFE] px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#1E3A8A]">
      <p className="flex items-start gap-2 min-w-0" role="status">
        <MailCheck className="w-5 h-5 shrink-0" />
        <span className="min-w-0 break-words">
          {error || (status === 'sent' ? `Link sent to ${user?.email}. Check spam too.` : `Confirm your email. We sent a link to ${user?.email}.`)}
        </span>
      </p>
      {status !== 'sent' && (
        <button
          type="button"
          onClick={resend}
          disabled={status === 'sending'}
          className="font-semibold text-[#1D4ED8] underline underline-offset-2 cursor-pointer disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending...' : 'Send again'}
        </button>
      )}
    </div>
  )
}

export default VerifyEmailBanner
