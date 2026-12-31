import React, { useState } from 'react'
import { ContentLoading } from '../../../components/ui/ContentLoading.tsx'
import { useSteadyLoading } from '../../../hooks/useSteadyLoading.ts'
import { ExternalLink, FolderGit2, Pencil, Plus, Trash2 } from 'lucide-react'
import { DraftConflictDialog } from '../../../components/auth/DraftConflictDialog.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog.tsx'
import type { PortfolioProject } from '../../Portfolio/types.ts'
import { usePortfolioDraft } from '../../Portfolio/usePortfolioDraft.ts'
import { AddProjectModal } from './AddProjectModal.tsx'
import { GithubImportModal } from './GithubImportModal.tsx'
import { PageHeading } from './PageHeading.tsx'
import { WorkspaceError } from './WorkspaceError.tsx'

const ICON_BUTTON = 'grid place-items-center w-9 h-9 rounded-lg text-[#475569] cursor-pointer transition-colors'

/** The projects on the portfolio. Saved into the portfolio itself, so both places always agree. */
export const ProjectsView: React.FC<{ onSaved: () => void }> = ({ onSaved }) => {
  const draft = usePortfolioDraft()
  const isLoading = useSteadyLoading(draft.isLoading)
  const projects = draft.data.projects
  const [editing, setEditing] = useState<PortfolioProject | 'new' | null>(null)
  const [deleting, setDeleting] = useState<PortfolioProject | null>(null)
  const [importing, setImporting] = useState(false)
  const [failed, setFailed] = useState(false)

  const save = async (next: PortfolioProject[]) => {
    draft.change({ ...draft.data, projects: next })
    const saved = await draft.flush()
    setFailed(!saved)
    if (saved) onSaved()
    return saved
  }

  const saveProject = (project: PortfolioProject) => {
    const exists = projects.some((p) => p.id === project.id)
    return save(exists ? projects.map((p) => (p.id === project.id ? project : p)) : [project, ...projects])
  }

  const add = (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={() => setImporting(true)} leftIcon={<FolderGit2 className="w-4 h-4" />}>
        Add from GitHub
      </Button>
      <Button onClick={() => setEditing('new')} leftIcon={<Plus className="w-4 h-4" />}>
        Add project
      </Button>
    </div>
  )

  if (draft.loadFailed) return <WorkspaceError onRetry={draft.reload} />

  return (
    <div className="space-y-5">
      <PageHeading title="Projects" action={!isLoading && projects.length > 0 && add}>
        These appear on your portfolio.
      </PageHeading>

      {failed && !editing && (
        <p role="alert" className="rounded-2xl bg-[#FFF1F2] px-5 py-4 text-sm text-[#9F1239]">
          Your last change is saved in this browser only.{' '}
          <button className="font-semibold underline underline-offset-2 cursor-pointer" onClick={() => save(projects)}>
            Try again
          </button>
        </p>
      )}

      {isLoading ? (
        <ContentLoading label="Getting your projects..." />
      ) : projects.length === 0 ? (
        <div className="rounded-2xl bg-[#DCE9FF] px-5 py-10 text-center">
          <h2 className="text-lg font-bold tracking-tight">No projects yet</h2>
          <p className="mx-auto mt-2 mb-5 max-w-md text-sm leading-relaxed text-[#334155]">
            College work, a small app or a hackathon entry all count. One good project is enough to start.
          </p>
          <div className="flex justify-center">{add}</div>
        </div>
      ) : (
        <ul className="rounded-2xl bg-white ring-1 ring-[#E2E8F0] divide-y divide-[#E8EEF8]">
          {projects.map((project) => (
            <li key={project.id} className="px-5 py-4 flex items-start gap-4">
              {project.imageUrl && (
                <img src={project.imageUrl} alt="" className="hidden sm:block w-20 aspect-[4/3] rounded-lg object-cover bg-[#E8EEF8]" onError={(e) => (e.currentTarget.style.display = 'none')} />
              )}
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-bold tracking-tight break-words">{project.title || 'Untitled project'}</h2>
                {project.description && (
                  <p className="mt-0.5 max-w-2xl text-sm leading-normal text-[#475569] line-clamp-2">
                    {project.description}
                  </p>
                )}
                {project.technologies.length > 0 && (
                  <p className="mt-1.5 text-[13px] text-[#1E40AF]">{project.technologies.join(', ')}</p>
                )}
                {(project.liveUrl || project.githubUrl) && (
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-medium">
                    {[
                      { label: 'Open project', url: project.liveUrl },
                      { label: 'See code', url: project.githubUrl },
                    ].map(
                      ({ label, url }) =>
                        url && (
                          <a
                            key={label}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-[#1D4ED8] underline underline-offset-4"
                          >
                            {label}
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ),
                    )}
                  </div>
                )}
              </div>
              <div className="flex flex-col sm:flex-row shrink-0 -mr-2 -mt-1">
                <button
                  onClick={() => setEditing(project)}
                  aria-label={`Edit ${project.title}`}
                  className={`${ICON_BUTTON} hover:bg-[#EEF3FB] hover:text-[#111827]`}
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleting(project)}
                  aria-label={`Delete ${project.title}`}
                  className={`${ICON_BUTTON} hover:bg-[#FFF1F2] hover:text-[#BE123C]`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <AddProjectModal
          project={editing === 'new' ? null : editing}
          onSave={saveProject}
          onClose={() => setEditing(null)}
        />
      )}

      {importing && (
        <GithubImportModal
          githubUrl={draft.data.profile.githubUrl}
          projects={projects}
          onAdd={(found) => save([...found, ...projects])}
          onClose={() => setImporting(false)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete "${deleting.title}"?`}
          confirmLabel="Delete project"
          danger
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            save(projects.filter((p) => p.id !== deleting.id))
            setDeleting(null)
          }}
        >
          It will also be removed from your portfolio. This cannot be undone.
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

export default ProjectsView
