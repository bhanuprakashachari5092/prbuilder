import React from 'react'
import { ShieldCheck } from 'lucide-react'
import { isFirebaseConfigured, getBaseAppUrl } from '../../../lib/firebase.ts'
import { getPlatformDomain } from '../../../lib/domainUtils.ts'
import { useAuth } from '../../../app/providers/AuthContext.tsx'
import { PageHeader, Panel } from './AdminUI.tsx'

export const AdminSettingsView: React.FC = () => {
  const { user, profile } = useAuth()

  const rows: Array<[string, React.ReactNode]> = [
    ['Signed in as', profile?.display_name || 'Admin'],
    ['Admin email', user?.email || '–'],
    ['Website', getBaseAppUrl()],
    ['Portfolio links end in', getPlatformDomain()],
    ['Database', isFirebaseConfigured() ? 'Set up' : 'Not set up'],
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="The basics of this site. These are set in the code, so they are read only here." />

      <Panel title="Site details">
        <dl className="divide-y divide-[#EEF2F7] text-sm sm:text-base">
          {rows.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-0.5 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:justify-between sm:gap-6">
              <dt className="text-[#64748B]">{label}</dt>
              <dd className="min-w-0 font-medium break-words text-[#14214F]">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <div className="flex items-start gap-4 rounded-2xl border border-[#CBD9F2] bg-[#EAF1FF] p-5">
        <ShieldCheck className="mt-0.5 size-6 shrink-0 text-[#2563EB]" />
        <div>
          <h2 className="font-semibold text-[#14214F]">Who can open this area</h2>
          <p className="mt-1 text-sm leading-relaxed text-[#475569] sm:text-base">
            Only the owner&rsquo;s verified email can read or change other people&rsquo;s work. The database rules check
            this, not only this page.
          </p>
        </div>
      </div>
    </div>
  )
}
