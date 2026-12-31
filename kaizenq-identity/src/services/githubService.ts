export interface GithubRepo {
  id: number
  name: string
  description: string
  /** Main language first, then the topics set on GitHub. */
  technologies: string[]
  url: string
  /** The live site set on the repository, or an empty string. */
  homepage: string
  isFork: boolean
  updatedAt: string
}

export type GithubReposResult =
  | { repos: GithubRepo[]; error?: undefined }
  | { repos?: undefined; error: 'not_found' | 'rate_limited' | 'offline' }

interface ApiRepo {
  id: number
  name: string
  description: string | null
  language: string | null
  topics?: string[]
  html_url: string
  homepage: string | null
  fork: boolean
  pushed_at: string | null
  updated_at: string
}

const PER_PAGE = 100
const MAX_PAGES = 3

/** Reads the username from "name", "@name" or a github.com link. Returns null if it cannot be one. */
export function parseGithubUsername(typed: string): string | null {
  const name = typed
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '')
    .replace(/^@/, '')
    .split(/[/?#]/)[0]
  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(name) ? name : null
}

/** Only real web addresses pass, so a repository cannot put a script link on a portfolio. */
function webAddress(typed: string | null): string {
  const value = typed?.trim()
  if (!value) return ''
  const url = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`
  return URL.canParse(url) && /^https?:$/.test(new URL(url).protocol) ? url : ''
}

/** A person's public repositories, newest work first and copies of other people's work last. */
export async function fetchPublicRepos(username: string): Promise<GithubReposResult> {
  const found: ApiRepo[] = []
  try {
    for (let page = 1; page <= MAX_PAGES; page++) {
      const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=${PER_PAGE}&page=${page}`,
        { headers: { Accept: 'application/vnd.github+json' } },
      )
      if (response.status === 404) return { error: 'not_found' }
      if (response.status === 403 || response.status === 429) return { error: 'rate_limited' }
      if (!response.ok) return { error: 'offline' }
      const batch = (await response.json()) as ApiRepo[]
      found.push(...batch)
      if (batch.length < PER_PAGE) break
    }
  } catch {
    return { error: 'offline' }
  }
  const repos = found.map((repo) => ({
    id: repo.id,
    name: repo.name,
    description: repo.description?.trim() ?? '',
    technologies: [...new Set([repo.language, ...(repo.topics ?? [])].filter((t): t is string => !!t))].slice(0, 6),
    url: repo.html_url,
    homepage: webAddress(repo.homepage),
    isFork: repo.fork,
    updatedAt: repo.pushed_at ?? repo.updated_at,
  }))
  return { repos: repos.sort((a, b) => Number(a.isFork) - Number(b.isFork)) }
}
