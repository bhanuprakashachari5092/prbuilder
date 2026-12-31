import React from 'react'
import { ContentLoading } from '../../../components/ui/ContentLoading.tsx'
import { useSteadyLoading } from '../../../hooks/useSteadyLoading.ts'
import { useAuth } from '../../../app/providers/AuthContext.tsx'
import type { PortfolioData } from '../../Portfolio/types.ts'
import { completePortfolio, portfolioHasContent } from '../../Portfolio/storage.ts'
import { completeResume, resumeHasContent } from '../../Resume/storage.ts'
import type { ResumeData } from '../../Resume/types.ts'
import type { DashboardTab } from '../types.ts'
import type { Workspace } from '../useWorkspace.ts'
import { DashboardStatCard } from './DashboardStatCard.tsx'
import { NextSteps, type NextStep } from './NextSteps.tsx'
import { PageHeading } from './PageHeading.tsx'
import { RecentActivity } from './RecentActivity.tsx'
import { WorkspaceError } from './WorkspaceError.tsx'

export interface WelcomeSectionProps {
  workspace: Workspace
  onSelectTab: (tab: DashboardTab) => void
}

/** The first page after signing in. */
export const WelcomeSection: React.FC<WelcomeSectionProps> = ({ workspace, onSelectTab }) => {
  const { user, profile } = useAuth()
  const { status, resume: resumeRow, portfolio: portfolioRow, activities, reload } = workspace
  const isLoading = useSteadyLoading(status === 'loading')
  const firstName = (profile?.display_name || user?.displayName || '').trim().split(/\s+/)[0]

  if (status === 'error') return <WorkspaceError onRetry={reload} />

  const savedResume = resumeRow?.resume_data ? completeResume(resumeRow.resume_data as unknown as ResumeData) : null
  const savedPortfolio = portfolioRow?.portfolio_data
    ? completePortfolio(portfolioRow.portfolio_data as unknown as PortfolioData)
    : null
  const resume = savedResume && resumeHasContent(savedResume) ? savedResume : null
  const portfolio = savedPortfolio && portfolioHasContent(savedPortfolio) ? savedPortfolio : null
  const liveSlug = portfolioRow?.publication_status === 'published' ? portfolioRow.slug : null

  const steps: NextStep[] = [
    { title: 'Write your resume', done: Boolean(resume), tab: 'resume' },
    { title: 'Add a project', done: Boolean(portfolio?.projects.length), tab: 'projects' },
    { title: 'Complete your profile', done: Boolean(profile?.headline && profile?.bio && profile?.location), tab: 'profile' },
    { title: 'Publish your portfolio', done: Boolean(liveSlug), tab: 'publish' },
  ]
  const next = steps.find((s) => !s.done)

  return (
    <div className="space-y-5">
      <PageHeading title={firstName ? `Hi, ${firstName}` : 'Hi there'}>
        {isLoading
          ? 'Opening your work...'
          : next
            ? `Next up: ${next.title.toLowerCase()}.`
            : 'Everything is ready. Share your link and keep it fresh.'}
      </PageHeading>

      {isLoading ? (
        <ContentLoading label="Getting your resume and portfolio..." className="min-h-96" />
      ) : (
        <div className="space-y-5 animate-fadeIn">
          <DashboardStatCard
            resume={resume}
            resumeSavedAt={resumeRow?.updated_at}
            portfolio={portfolio}
            portfolioSavedAt={portfolioRow?.updated_at}
            liveSlug={liveSlug}
            onOpenResume={() => onSelectTab('resume')}
            onOpenPortfolio={() => onSelectTab('portfolio')}
            onOpenPublish={() => onSelectTab('publish')}
          />
          <div className={activities.length > 0 ? 'grid lg:grid-cols-2 gap-5 items-start' : ''}>
            {next && <NextSteps steps={steps} onSelectTab={onSelectTab} />}
            {activities.length > 0 && <RecentActivity activities={activities} />}
          </div>
        </div>
      )}
    </div>
  )
}

export default WelcomeSection
