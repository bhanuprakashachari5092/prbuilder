import React, { useEffect, useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button.tsx'
import type { PortfolioProject } from '../../Portfolio/types.ts'
import { formatExternalUrl } from '../../Portfolio/validation.ts'
import { Field } from './Field.tsx'

export interface AddProjectModalProps {
  /** The project to edit, or null for a new one. */
  project: PortfolioProject | null
  onSave: (project: PortfolioProject) => Promise<boolean>
  onClose: () => void
}

function linkError(link: string): string | undefined {
  if (!link) return undefined
  const isSite = URL.canParse(link) && /^[^.]+(\.[^.]+)+$/.test(new URL(link).hostname)
  return isSite ? undefined : 'This link does not look right'
}

/** Render it only while it is open, so every opening starts from the right project. */
export const AddProjectModal: React.FC<AddProjectModalProps> = ({ project, onSave, onClose }) => {
  const ref = useRef<HTMLDialogElement>(null)
  const [title, setTitle] = useState(project?.title ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [technologies, setTechnologies] = useState(project?.technologies.join(', ') ?? '')
  const [liveUrl, setLiveUrl] = useState(project?.liveUrl ?? '')
  const [githubUrl, setGithubUrl] = useState(project?.githubUrl ?? '')
  const [status, setStatus] = useState<'idle' | 'invalid' | 'saving' | 'failed'>('idle')

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  const live = liveUrl.trim() && formatExternalUrl(liveUrl)
  const github = githubUrl.trim() && formatExternalUrl(githubUrl)
  const errors = {
    title: title.trim() ? undefined : 'Give the project a name',
    live: linkError(live),
    github: linkError(github),
  }
  const shown: Partial<typeof errors> = status === 'invalid' ? errors : {}

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (errors.title || errors.live || errors.github) {
      setStatus('invalid')
      return
    }
    setStatus('saving')
    const saved = await onSave({
      ...project,
      id: project?.id ?? `proj_${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      technologies: technologies.split(',').map((t) => t.trim()).filter(Boolean),
      liveUrl: live,
      githubUrl: github,
    })
    if (saved) onClose()
    else setStatus('failed')
  }

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      aria-labelledby="project-title"
      className="m-auto w-[calc(100%-2rem)] max-w-xl max-h-[calc(100dvh-2rem)] rounded-2xl bg-white p-5 text-[#111827] shadow-2xl backdrop:bg-[#0B1433]/50"
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <h2 id="project-title" className="text-lg font-bold tracking-tight">
          {project ? 'Edit project' : 'Add a project'}
        </h2>
        <Field label="Project name" value={title} onChange={setTitle} error={shown.title} maxLength={120} />
        <Field
          label="What does it do?"
          value={description}
          onChange={setDescription}
          rows={4}
          hint="Say who it helps and what you built."
        />
        <Field
          label="Built with"
          value={technologies}
          onChange={setTechnologies}
          placeholder="React, Python, MySQL"
          hint="Separate with commas."
        />
        <div className="grid sm:grid-cols-2 gap-5">
          <Field
            label="Live link (optional)"
            value={liveUrl}
            onChange={setLiveUrl}
            inputMode="url"
            placeholder="myproject.com"
            error={shown.live}
          />
          <Field
            label="Code link (optional)"
            value={githubUrl}
            onChange={setGithubUrl}
            inputMode="url"
            placeholder="github.com/you/project"
            error={shown.github}
          />
        </div>
        {status === 'failed' && (
          <p role="alert" className="text-sm text-[#BE123C]">
            Could not save to your account. Check your internet connection, then try again.
          </p>
        )}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={status === 'saving'}>
            Save project
          </Button>
        </div>
      </form>
    </dialog>
  )
}

export default AddProjectModal
