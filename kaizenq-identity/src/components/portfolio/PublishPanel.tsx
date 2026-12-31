import React, { useEffect, useState } from 'react'
import { Check, Copy, Download, ExternalLink } from 'lucide-react'
import QRCode from 'qrcode'
import { useAuth } from '../../app/providers/AuthContext.tsx'
import { DraftConflictDialog } from '../auth/DraftConflictDialog.tsx'
import { PortfolioDownloadButton } from '../download/PortfolioDownloadButton.tsx'
import { Button } from '../ui/Button.tsx'
import { ContentLoading } from '../ui/ContentLoading.tsx'
import { useSteadyLoading } from '../../hooks/useSteadyLoading.ts'
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx'
import { validateSubdomainSlug } from '../../lib/domainUtils.ts'
import { getBaseAppUrl } from '../../lib/firebase.ts'
import { portfolioService } from '../../services/portfolioService.ts'
import { Field } from '../../pages/Dashboard/components/Field.tsx'
import type { usePortfolioDraft } from '../../pages/Portfolio/usePortfolioDraft.ts'

const LiveLink: React.FC<{ url: string; name: string }> = ({ url, name }) => {
  const [qr, setQr] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    QRCode.toDataURL(url, { width: 640, margin: 2, color: { dark: '#14214F', light: '#FFFFFF' } })
      .then(setQr)
      .catch((err) => console.warn('Could not draw the QR code:', err))
  }, [url])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.warn('Copy was blocked:', err)
    }
  }

  const link = encodeURIComponent(url)
  const share = [
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${link}` },
    { name: 'WhatsApp', href: `https://api.whatsapp.com/send?text=${encodeURIComponent(`My portfolio: ${url}`)}` },
    { name: 'X', href: `https://twitter.com/intent/tweet?text=${encodeURIComponent('My portfolio')}&url=${link}` },
    {
      name: 'Email',
      href: `mailto:?subject=${encodeURIComponent(`${name}, portfolio`)}&body=${encodeURIComponent(`Here is my portfolio: ${url}`)}`,
    },
  ]

  return (
    <section className="rounded-2xl bg-[#14214F] text-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center gap-8 md:gap-12">
      <div className="flex-1 min-w-0">
        <h2 className="text-lg font-bold tracking-tight">Your portfolio is live</h2>
        <p className="mt-3 text-[15px] font-medium text-[#5AD1FF] break-all">{url}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="secondary"
           
            className="text-[#14214F]"
            onClick={copy}
            leftIcon={copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          >
            {copied ? 'Copied' : 'Copy link'}
          </Button>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[#5F73B8] px-6 py-3 text-sm font-semibold hover:bg-white/10 transition-colors"
          >
            Open
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
        <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#C6D3F5]">
          Share on
          {share.map((s) => (
            <a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-white underline underline-offset-4 decoration-[#5F73B8] hover:decoration-white"
            >
              {s.name}
            </a>
          ))}
        </p>
      </div>
      {qr && (
        <div className="shrink-0 self-start md:self-auto text-center">
          <img src={qr} alt="QR code that opens your portfolio" className="w-44 h-44 rounded-2xl" />
          <a
            href={qr}
            download="portfolio-qr.png"
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4 decoration-[#5F73B8] hover:decoration-white"
          >
            <Download className="w-4 h-4" />
            Save QR code
          </a>
        </div>
      )}
    </section>
  )
}

export interface PublishPanelProps {
  draft: ReturnType<typeof usePortfolioDraft>
  onOpenPreview: () => void
  onOpenEditor: () => void
  onChanged?: () => void
}

/** Choose a link, publish, share, download or take the portfolio offline. */
export const PublishPanel: React.FC<PublishPanelProps> = ({ draft, onOpenPreview, onOpenEditor, onChanged }) => {
  const isLoading = useSteadyLoading(draft.isLoading)
  const { user } = useAuth()
  const { data, row } = draft
  const [typedSlug, setTypedSlug] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isUnpublishOpen, setIsUnpublishOpen] = useState(false)

  const isLive = row?.publication_status === 'published' && Boolean(row.slug)
  const slug = typedSlug ?? data.profile.slug
  const base = getBaseAppUrl()
  const missing = [
    !data.profile.fullName.trim() && 'your name',
    !data.profile.title.trim() && 'your job title',
  ].filter(Boolean)

  const publish = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    const check = validateSubdomainSlug(slug)
    if (!check.valid) {
      setError(check.error || 'Choose another link.')
      return
    }
    setBusy(true)
    setError(null)
    // Keep the chosen link in the portfolio too, so the editor shows the same one
    draft.change({ ...data, profile: { ...data.profile, slug } })
    const saved = await draft.flush()
    const current = saved ? (await portfolioService.getUserPortfolio(user.id)).data : null
    const result = current ? await portfolioService.publishPortfolio(current.id, slug) : null
    if (result?.success) {
      await draft.reload()
      onChanged?.()
    } else {
      setError(result?.error?.message || 'Could not publish. Check your internet connection, then try again.')
    }
    setBusy(false)
  }

  const unpublish = async () => {
    if (!row) return
    setBusy(true)
    setError(null)
    const { success } = await portfolioService.unpublishPortfolio(row.id)
    if (success) {
      await draft.reload()
      onChanged?.()
    } else {
      setError('Could not unpublish. Check your internet connection, then try again.')
    }
    setBusy(false)
    setIsUnpublishOpen(false)
  }

  return (
    <div className="space-y-5">
      {isLoading ? (
        <ContentLoading label="Checking your portfolio..." />
      ) : isLive ? (
        <>
          <LiveLink url={`${base}/p/${row!.slug}`} name={data.profile.fullName} />
          {error && (
            <p role="alert" className="text-sm text-[#BE123C]">
              {error}
            </p>
          )}
        </>
      ) : missing.length > 0 ? (
        <section className="rounded-2xl bg-[#DCE9FF] p-5 sm:p-6">
          <h2 className="text-lg font-bold tracking-tight">Almost there</h2>
          <p className="mt-2 mb-6 text-sm text-[#334155]">Add {missing.join(' and ')} to your portfolio first.</p>
          <Button onClick={onOpenEditor}>
            Edit portfolio
          </Button>
        </section>
      ) : (
        <form onSubmit={publish} noValidate className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-[#E2E8F0]">
          <div className="max-w-lg">
            <Field
              label="Choose your link"
              value={slug}
              onChange={(value) => {
                setTypedSlug(value.toLowerCase().replace(/[^a-z0-9-]/g, ''))
                setError(null)
              }}
              placeholder="your-name"
              maxLength={48}
              error={error || undefined}
              hint={slug ? `${base}/p/${slug}` : 'Letters, numbers and hyphens.'}
            />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button type="submit" isLoading={busy}>
              Publish portfolio
            </Button>
            <Button type="button" variant="secondary" onClick={onOpenPreview}>
              Preview first
            </Button>
          </div>
        </form>
      )}

      {!draft.isLoading && (
        <section className="rounded-2xl bg-white ring-1 ring-[#E2E8F0] divide-y divide-[#E8EEF8]">
          <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="max-w-lg">
              <h2 className="text-[15px] font-bold">Download the website files</h2>
              <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                A ZIP you can host yourself on GitHub Pages, Netlify or Vercel.
              </p>
            </div>
            <PortfolioDownloadButton data={data} variant="secondary" label="Download ZIP" className="whitespace-nowrap" />
          </div>
          {isLive && (
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="max-w-lg">
                <h2 className="text-[15px] font-bold">Take it offline</h2>
                <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                  Your work stays saved. Unpublish first if you want to choose a different link.
                </p>
              </div>
              <Button variant="secondary" className="text-[#BE123C]" onClick={() => setIsUnpublishOpen(true)}>
                Unpublish
              </Button>
            </div>
          )}
        </section>
      )}

      {isUnpublishOpen && (
        <ConfirmDialog
          title="Take your portfolio offline?"
          confirmLabel="Unpublish"
          danger
          isLoading={busy}
          onConfirm={unpublish}
          onCancel={() => setIsUnpublishOpen(false)}
        >
          Your link and QR code will stop working until you publish again.
        </ConfirmDialog>
      )}

      {draft.conflict && (
        <DraftConflictDialog
          kind="portfolio"
          localTime={draft.conflict.localTime}
          accountTime={draft.conflict.row.updated_at}
          onChoose={draft.resolveConflict}
        />
      )}
    </div>
  )
}

export default PublishPanel
