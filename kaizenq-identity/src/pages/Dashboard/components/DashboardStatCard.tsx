import React, { useEffect, useRef, useState } from 'react'
import { ArrowRight, ExternalLink } from 'lucide-react'
import { Button } from '../../../components/ui/Button.tsx'
import { ResumeDownloadButton } from '../../../components/download/ResumeDownloadButton.tsx'
import { PortfolioScreen, ResumeSheet } from '../../../components/home/TemplateArt.tsx'
import { TEMPLATES_DATA } from '../../../lib/constants.ts'
import { cn } from '../../../lib/utils.ts'
import { PublicPortfolioView } from '../../Portfolio/components/public/PublicPortfolioView.tsx'
import type { PortfolioData } from '../../Portfolio/types.ts'
import { ResumeDocument } from '../../Resume/components/templates/ResumeDocument.tsx'
import type { ResumeData } from '../../Resume/types.ts'

const RESUME_ART = TEMPLATES_DATA.find((t) => t.kind === 'resume')!
const PORTFOLIO_ART = TEMPLATES_DATA.find((t) => t.kind === 'portfolio')!

/** A page drawn at its real width, then shrunk to fit. Looks only: nothing inside can be clicked or focused. */
const Miniature: React.FC<{ width: number; className?: string; children: React.ReactNode }> = ({
  width,
  className,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width))
    observer.observe(el)
    return () => observer.disconnect()
  }, [width])

  return (
    <div ref={ref} inert aria-hidden="true" className={cn('overflow-hidden select-none', className)}>
      <div className="origin-top-left" style={{ width, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
}

export interface DashboardStatCardProps {
  /** Null until the person has written something. */
  resume: ResumeData | null
  resumeSavedAt?: string
  portfolio: PortfolioData | null
  portfolioSavedAt?: string
  liveSlug: string | null
  onOpenResume: () => void
  onOpenPortfolio: () => void
  onOpenPublish: () => void
}

const savedAgo = (iso?: string) => {
  if (!iso) return ''
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return 'Saved just now'
  if (minutes < 60) return `Saved ${minutes} min ago`
  if (minutes < 24 * 60) return `Saved ${Math.floor(minutes / 60)} h ago`
  return `Saved on ${new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short' })}`
}

const PANEL = 'rounded-2xl overflow-hidden flex flex-col'

/** The two things people come here for, each shown as it really looks. */
export const DashboardStatCard: React.FC<DashboardStatCardProps> = ({
  resume,
  resumeSavedAt,
  portfolio,
  portfolioSavedAt,
  liveSlug,
  onOpenResume,
  onOpenPortfolio,
  onOpenPublish,
}) => (
  <div className="grid md:grid-cols-2 gap-5">
    <section className={cn(PANEL, 'bg-[#DCE9FF]')}>
      <button onClick={onOpenResume} tabIndex={-1} aria-hidden="true" className="group block h-44 sm:h-52 overflow-hidden cursor-pointer">
        <div className="mx-auto mt-6 w-[62%] max-w-72 transition-transform duration-300 ease-out group-hover:-translate-y-2">
          {resume ? (
            <Miniature width={794} className="aspect-[210/297] rounded-md bg-white shadow-[0_14px_40px_rgba(20,33,79,0.28)]">
              <div className="p-12 bg-white text-gray-950 text-left">
                <ResumeDocument data={resume} />
              </div>
            </Miniature>
          ) : (
            <div className="aspect-[210/297]">
              <ResumeSheet item={RESUME_ART} className="rounded-md shadow-[0_14px_40px_rgba(20,33,79,0.28)]" />
            </div>
          )}
        </div>
      </button>
      <div className="relative flex-1 flex flex-col bg-[#DCE9FF] p-5">
        <h2 className="text-lg font-extrabold tracking-tight">Resume</h2>
        <p className="mt-1 text-sm text-[#334155]">
          {resume ? savedAgo(resumeSavedAt) : 'Not started yet. Fill in the form and get a PDF.'}
        </p>
        <div className="mt-4 pt-0 flex flex-wrap gap-3">
          <Button onClick={onOpenResume} rightIcon={<ArrowRight className="w-4 h-4" />}>
            {resume ? 'Edit resume' : 'Start resume'}
          </Button>
          {resume && <ResumeDownloadButton data={resume} variant="secondary" label="PDF" />}
        </div>
      </div>
    </section>

    <section className={cn(PANEL, 'bg-[#14214F] text-white')}>
      <button onClick={onOpenPortfolio} tabIndex={-1} aria-hidden="true" className="group block h-44 sm:h-52 overflow-hidden cursor-pointer">
        <div className="mx-auto mt-6 w-[82%] h-full rounded-t-xl overflow-hidden flex flex-col shadow-[0_24px_50px_-12px_rgba(3,8,30,0.7)] transition-transform duration-300 ease-out group-hover:-translate-y-2">
          <span className="flex items-center gap-1.5 h-7 px-3 shrink-0 bg-[#E2E8F0]">
            {[0, 1, 2].map((n) => (
              <span key={n} className="w-2 h-2 rounded-full bg-[#94A3B8]" />
            ))}
          </span>
          {portfolio ? (
            <Miniature width={900} className="flex-1 text-left bg-white">
              <PublicPortfolioView data={portfolio} />
            </Miniature>
          ) : (
            <div className="flex-1 min-h-0">
              <PortfolioScreen item={PORTFOLIO_ART} />
            </div>
          )}
        </div>
      </button>
      <div className="relative flex-1 flex flex-col bg-[#14214F] p-5">
        <h2 className="text-lg font-extrabold tracking-tight">Portfolio</h2>
        <p className="mt-1 text-sm text-[#C6D3F5]">
          {liveSlug ? (
            <a
              href={`/p/${liveSlug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex max-w-full items-center gap-1.5 text-[#5AD1FF] font-medium underline underline-offset-4"
            >
              <span className="truncate">Live at /p/{liveSlug}</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
          ) : portfolio ? (
            `${savedAgo(portfolioSavedAt)}. Only you can see it.`
          ) : (
            'Not started yet. Make a website for your projects.'
          )}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="secondary"
           
            className="text-[#14214F]"
            onClick={onOpenPortfolio}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            {portfolio ? 'Edit portfolio' : 'Start portfolio'}
          </Button>
          {portfolio && (
            <Button
              variant="outline"
             
              onClick={onOpenPublish}
              className="border-[#5F73B8] text-white hover:bg-white/10 hover:border-white active:bg-white/20"
            >
              {liveSlug ? 'Share' : 'Publish'}
            </Button>
          )}
        </div>
      </div>
    </section>
  </div>
)

export default DashboardStatCard
