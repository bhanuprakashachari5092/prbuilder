import React, { useState } from 'react'
import { useAuth } from '../../app/providers/AuthContext.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { authService } from '../../services/authService.ts'
import { PageHeading } from '../Dashboard/components/PageHeading.tsx'
import { PaymentHistoryView } from './components/PaymentHistoryView.tsx'

export interface SettingsProps {
  /** The live portfolio link name, or null while it is private. */
  liveSlug: string | null
  onOpenPublish: () => void
}

const Row: React.FC<{ title: string; text: React.ReactNode; children?: React.ReactNode }> = ({ title, text, children }) => (
  <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div className="min-w-0">
      <h2 className="text-[15px] font-bold">{title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-[#475569] break-words">{text}</p>
    </div>
    {children && <div className="shrink-0">{children}</div>}
  </div>
)

export const Settings: React.FC<SettingsProps> = ({ liveSlug, onOpenPublish }) => {
  const { user, signOut } = useAuth()
  const [reset, setReset] = useState<'idle' | 'sending' | 'sent' | string>('idle')
  const usesPassword = user?.app_metadata.provider === 'password'

  const sendReset = async () => {
    if (!user?.email) return
    setReset('sending')
    const { error } = await authService.resetPassword(user.email)
    setReset(error ? error.message : 'sent')
  }

  return (
    <div className="space-y-5">
      <PageHeading title="Settings" />

      <section className="rounded-2xl bg-white ring-1 ring-[#E2E8F0] divide-y divide-[#E8EEF8]">
        <Row title="Email" text={user?.email} />
        {usesPassword ? (
          <Row
            title="Password"
            text={
              reset === 'sent'
                ? 'Link sent. Check your inbox and spam folder.'
                : reset === 'idle' || reset === 'sending'
                  ? 'We email you a link to set a new one.'
                  : reset
            }
          >
            {reset !== 'sent' && (
              <Button variant="secondary" onClick={sendReset} isLoading={reset === 'sending'}>
                Change password
              </Button>
            )}
          </Row>
        ) : (
          <Row title="Password" text="You sign in with Google, so there is no password to manage here." />
        )}
        <Row
          title="Who can see your work"
          text={
            liveSlug
              ? `Anyone with your link /p/${liveSlug} can see your portfolio. Your resume is private.`
              : 'Only you. Your portfolio stays private until you publish it, and your resume is always private.'
          }
        >
          <Button variant="secondary" onClick={onOpenPublish}>
            {liveSlug ? 'Manage link' : 'Publish'}
          </Button>
        </Row>
        <Row title="Sign out" text="Signs you out on this browser.">
          <Button variant="secondary" className="text-[#BE123C]" onClick={() => signOut()}>
            Sign out
          </Button>
        </Row>
      </section>

      <PaymentHistoryView />
    </div>
  )
}

export default Settings
