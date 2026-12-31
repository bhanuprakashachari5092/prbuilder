import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../app/providers/AuthContext.tsx'
import { whenSaved } from '../../hooks/useAccountDraft.ts'
import { activityService, type UserActivity } from '../../services/activityService.ts'
import { portfolioService, type PortfolioRow } from '../../services/portfolioService.ts'
import { resumeService, type ResumeRow } from '../../services/resumeService.ts'

export interface Workspace {
  status: 'loading' | 'ready' | 'error'
  resume: ResumeRow | null
  portfolio: PortfolioRow | null
  activities: UserActivity[]
  reload: () => Promise<void>
}

/** Everything the dashboard shows about the signed-in person's saved work. */
export function useWorkspace(): Workspace {
  const { user, isConfigured } = useAuth()
  const userId = isConfigured ? user?.id : undefined
  const [state, setState] = useState<Omit<Workspace, 'reload'>>({
    status: 'loading',
    resume: null,
    portfolio: null,
    activities: [],
  })

  const reload = useCallback(async () => {
    if (!userId) return
    await whenSaved()
    const [portfolio, resume, activity] = await Promise.all([
      portfolioService.getUserPortfolio(userId),
      resumeService.getUserResume(userId),
      activityService.getUserActivities(userId),
    ])
    if (portfolio.error || resume.error) {
      console.warn('Loading the workspace failed:', portfolio.error || resume.error)
      setState((prev) => ({ ...prev, status: 'error' }))
      return
    }
    setState({ status: 'ready', portfolio: portfolio.data, resume: resume.data, activities: activity.data })
  }, [userId])

  useEffect(() => {
    reload()
  }, [reload])

  return { ...state, reload }
}
