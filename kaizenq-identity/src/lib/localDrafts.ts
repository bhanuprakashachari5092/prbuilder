const OWNER_KEY = 'prbuilder_draft_owner'
const DRAFT_KEYS = ['kaizenq_resume_draft_v1', 'kaizenq_portfolio_draft_v1']

/**
 * Makes the drafts kept in this browser belong to the account that just signed in.
 * Another account's drafts are set aside, and come back when that account returns,
 * so on a shared computer nobody opens or uploads someone else's resume.
 */
export function claimLocalDrafts(uid: string): void {
  try {
    const owner = localStorage.getItem(OWNER_KEY)
    if (owner === uid) return
    // Drafts with no owner were started before signing in, so they go with this account.
    if (owner) {
      for (const key of DRAFT_KEYS) {
        const current = localStorage.getItem(key)
        if (current !== null) localStorage.setItem(`${key}:${owner}`, current)
        localStorage.removeItem(key)

        const own = localStorage.getItem(`${key}:${uid}`)
        if (own !== null) localStorage.setItem(key, own)
        localStorage.removeItem(`${key}:${uid}`)
      }
    }
    localStorage.setItem(OWNER_KEY, uid)
  } catch {
    // Storage is blocked: there are no local drafts to protect
  }
}
