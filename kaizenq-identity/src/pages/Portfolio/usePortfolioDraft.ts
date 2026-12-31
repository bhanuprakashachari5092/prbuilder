import { useEffect } from 'react'
import { useAuth } from '../../app/providers/AuthContext.tsx'
import { useAccountDraft, type DraftSource } from '../../hooks/useAccountDraft.ts'
import { validateSubdomainSlug } from '../../lib/domainUtils.ts'
import { slugify } from '../../lib/utils.ts'
import { portfolioService, type PortfolioRow } from '../../services/portfolioService.ts'
import { DEFAULT_EMPTY_PORTFOLIO } from './sampleData.ts'
import { completePortfolio, loadPortfolioDraft, portfolioHasContent, savePortfolioDraft } from './storage.ts'
import type { PortfolioData } from './types.ts'

const PORTFOLIO_SOURCE: DraftSource<PortfolioData, PortfolioRow> = {
  empty: DEFAULT_EMPTY_PORTFOLIO,
  readLocal: () => {
    const { data, exists } = loadPortfolioDraft()
    return exists ? data : null
  },
  writeLocal: savePortfolioDraft,
  fetchCloud: (userId) => portfolioService.getUserPortfolio(userId),
  saveCloud: (userId, data) => portfolioService.saveUserPortfolio(userId, data, data.profile.slug),
  fromRow: (row) => (row.portfolio_data ? completePortfolio(row.portfolio_data as unknown as PortfolioData) : null),
  hasContent: portfolioHasContent,
}

/** The signed-in person's portfolio, started with the name, email and link we already know. */
export function usePortfolioDraft() {
  const { user, profile, isConfigured } = useAuth()
  const draft = useAccountDraft(PORTFOLIO_SOURCE, isConfigured ? user?.id : undefined)
  const { data, isLoading, prefill } = draft

  const accountName = profile?.display_name?.trim() || user?.displayName?.trim() || ''
  const accountEmail = user?.email?.trim() || ''

  useEffect(() => {
    if (isLoading) return
    const { fullName, email, slug } = data.profile
    const suggested = slugify(accountName || accountEmail.split('@')[0])
    // "portfolio" was the old default for everyone, and nobody can publish under it
    const link = slug && slug !== 'portfolio' ? slug : validateSubdomainSlug(suggested).valid ? suggested : ''
    const next = { fullName: fullName || accountName, email: email || accountEmail, slug: link }
    if (next.fullName === fullName && next.email === email && next.slug === slug) return
    prefill({ ...data, profile: { ...data.profile, ...next } })
    // Only when the draft or the account details arrive, so a cleared field stays cleared while typing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, accountName, accountEmail])

  return { ...draft, accountName, accountEmail }
}
