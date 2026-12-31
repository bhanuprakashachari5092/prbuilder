import React, { useEffect, useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button.tsx'
import { cn } from '../../../lib/utils.ts'
import { fetchPublicRepos, parseGithubUsername, type GithubRepo } from '../../../services/githubService.ts'
import type { PortfolioProject } from '../../Portfolio/types.ts'
import { Field } from './Field.tsx'

export interface GithubImportModalProps {
  /** Filled in for the person when their portfolio already has a GitHub link. */
  githubUrl?: string
  /** Projects already on the portfolio, so none is added twice. */
  projects: PortfolioProject[]
  onAdd: (projects: PortfolioProject[]) => Promise<unknown>
  onClose: () => void
}

const ERRORS = {
  not_found: 'No GitHub account has this username. Check the spelling.',
  rate_limited: 'GitHub is not taking more requests from your network right now. Try again in an hour.',
  offline: 'Could not reach GitHub. Check your internet connection, then try again.',
}

const linkKey = (url?: string) =>
  (url ?? '').trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/(\.git)?\/*$/, '')

/** "my-todo_app" reads better as "My todo app" on a portfolio. */
const readableName = (name: string) => {
  const words = name.replace(/[-_]+/g, ' ').trim() || name
  return words.charAt(0).toUpperCase() + words.slice(1)
}

const toProject = (repo: GithubRepo): PortfolioProject => ({
  id: `proj_gh_${repo.id}`,
  title: readableName(repo.name),
  description: repo.description,
  technologies: repo.technologies,
  githubUrl: repo.url,
  liveUrl: repo.homepage,
})

/** Lists a person's public GitHub repositories and adds the ticked ones to the portfolio. */
export const GithubImportModal: React.FC<GithubImportModalProps> = ({ githubUrl, projects, onAdd, onClose }) => {
  const ref = useRef<HTMLDialogElement>(null)
  const latest = useRef(0)
  const [username, setUsername] = useState(() => parseGithubUsername(githubUrl ?? '') ?? '')
  const [status, setStatus] = useState<'idle' | 'loading' | 'saving'>('idle')
  const [error, setError] = useState<string>()
  const [repos, setRepos] = useState<GithubRepo[] | null>(null)
  const [picked, setPicked] = useState<number[]>([])

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  const added = new Set(projects.map((p) => linkKey(p.githubUrl)))

  const changeUsername = (value: string) => {
    latest.current++
    setUsername(value)
    setError(undefined)
    setRepos(null)
    setPicked([])
    setStatus('idle')
  }

  const find = async (e: React.FormEvent) => {
    e.preventDefault()
    const name = parseGithubUsername(username)
    if (!name) {
      setError('Enter a GitHub username or profile link')
      return
    }
    const request = ++latest.current
    setError(undefined)
    setRepos(null)
    setPicked([])
    setStatus('loading')
    const result = await fetchPublicRepos(name)
    if (request !== latest.current) return
    setStatus('idle')
    if (result.error) setError(ERRORS[result.error])
    else setRepos(result.repos)
  }

  const add = async () => {
    setStatus('saving')
    await onAdd((repos ?? []).filter((r) => picked.includes(r.id)).map(toProject))
    onClose()
  }

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      aria-labelledby="github-title"
      className="m-auto w-[calc(100%-2rem)] max-w-xl max-h-[calc(100dvh-2rem)] rounded-2xl bg-white p-0 text-[#111827] shadow-2xl backdrop:bg-[#0B1433]/50"
    >
      <div className="flex flex-col max-h-[calc(100dvh-2rem)]">
        <form onSubmit={find} noValidate className="p-5 pb-4 space-y-4">
          <h2 id="github-title" className="text-lg font-bold tracking-tight">
            Add projects from GitHub
          </h2>
          <Field
            label="GitHub username"
            value={username}
            onChange={changeUsername}
            placeholder="your-username"
            hint="A profile link works too. Only public repositories are shown."
            error={error}
            autoComplete="off"
          />
          <Button type="submit" variant={repos?.length ? 'secondary' : 'primary'} isLoading={status === 'loading'}>
            Show repositories
          </Button>
        </form>

        {repos?.length === 0 && (
          <p role="status" className="mx-5 mb-4 rounded-xl bg-[#EEF3FB] px-4 py-3 text-sm text-[#334155]">
            This account has no public repositories yet.
          </p>
        )}

        {!!repos?.length && (
          <ul
            aria-label="Public repositories"
            className="flex-1 min-h-0 overflow-y-auto border-t border-[#E2E8F0] divide-y divide-[#E8EEF8]"
          >
            {repos.map((repo) => {
              const isAdded = added.has(linkKey(repo.url))
              return (
                <li key={repo.id}>
                  <label
                    className={cn(
                      'flex items-start gap-3 px-5 py-3',
                      isAdded ? 'bg-[#F8FAFC]' : 'cursor-pointer hover:bg-[#F5F8FE]',
                    )}
                  >
                    <input
                      type="checkbox"
                      className="mt-0.5 w-4 h-4 shrink-0 accent-[#2563EB]"
                      checked={isAdded || picked.includes(repo.id)}
                      disabled={isAdded || status === 'saving'}
                      onChange={(e) =>
                        setPicked((prev) => (e.target.checked ? [...prev, repo.id] : prev.filter((id) => id !== repo.id)))
                      }
                    />
                    <span className="flex-1 min-w-0">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="text-sm font-semibold break-words min-w-0">{repo.name}</span>
                        <span className="shrink-0 text-[13px] text-[#475569]">
                          {isAdded
                            ? 'Already added'
                            : new Date(repo.updatedAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                        </span>
                      </span>
                      {repo.description && (
                        <span className="mt-0.5 text-[13px] text-[#475569] line-clamp-2">{repo.description}</span>
                      )}
                      {(repo.technologies.length > 0 || repo.isFork) && (
                        <span className="mt-0.5 block text-[13px] text-[#1E40AF]">
                          {[repo.isFork && 'Copied from another repository', ...repo.technologies].filter(Boolean).join(', ')}
                        </span>
                      )}
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 p-5 pt-4 border-t border-[#E2E8F0]">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          {!!repos?.length && (
            <Button type="button" onClick={add} disabled={picked.length === 0} isLoading={status === 'saving'}>
              {picked.length === 0 ? 'Select repositories' : `Add ${picked.length} ${picked.length === 1 ? 'project' : 'projects'}`}
            </Button>
          )}
        </div>
      </div>
    </dialog>
  )
}

export default GithubImportModal
