import React from 'react'
import { PublishPanel } from '../../../components/portfolio/PublishPanel.tsx'
import { usePortfolioDraft } from '../../Portfolio/usePortfolioDraft.ts'
import { PageHeading } from './PageHeading.tsx'
import { WorkspaceError } from './WorkspaceError.tsx'

export interface PublishShareViewProps {
  onOpenPreview: () => void
  onOpenEditor: () => void
  onChanged: () => void
}

export const PublishShareView: React.FC<PublishShareViewProps> = (props) => {
  const draft = usePortfolioDraft()
  if (draft.loadFailed) return <WorkspaceError onRetry={draft.reload} />

  return (
    <div className="space-y-8">
      <PageHeading title="Publish and share">
        {draft.isLoading
          ? 'Checking your portfolio...'
          : draft.row?.publication_status === 'published'
            ? 'Changes you make in the editor go live on their own.'
            : 'Put your portfolio online and get a link anyone can open.'}
      </PageHeading>
      <PublishPanel draft={draft} {...props} />
    </div>
  )
}

export default PublishShareView
