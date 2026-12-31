import React, { useState } from 'react'
import {
  FileSpreadsheet,
  Download,
  Users,
  FileText,
  Globe,
} from 'lucide-react'
import { Button } from '../../../components/ui/Button.tsx'
import { PageHeader, TINTS, type Tint } from './AdminUI.tsx'
import { adminService, type AdminOverviewStats } from '../../../services/adminService.ts'

interface AdminReportsViewProps {
  stats: AdminOverviewStats | null
}

export const AdminReportsView: React.FC<AdminReportsViewProps> = ({ stats }) => {
  const [isExportingUsers, setIsExportingUsers] = useState(false)
  const [isExportingResumes, setIsExportingResumes] = useState(false)
  const [isExportingPortfolios, setIsExportingPortfolios] = useState(false)
  const [isExportingSummary, setIsExportingSummary] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const handleExportUsers = async () => {
    setIsExportingUsers(true)
    setStatusMessage(null)
    try {
      const res = await adminService.getUsers({ page: 1, pageSize: 500 })
      if (res.data?.items && res.data.items.length > 0) {
        adminService.exportUsersCsv(res.data.items)
        setStatusMessage(`Saved ${res.data.items.length} users.`)
      } else {
        setStatusMessage('There are no users to save yet.')
      }
    } catch (err) {
      setStatusMessage(`Export failed: ${(err as Error).message}`)
    } finally {
      setIsExportingUsers(false)
    }
  }

  const handleExportResumes = async () => {
    setIsExportingResumes(true)
    setStatusMessage(null)
    try {
      const res = await adminService.getResumes({ page: 1, pageSize: 500 })
      if (res.data?.items && res.data.items.length > 0) {
        adminService.exportResumesCsv(res.data.items)
        setStatusMessage(`Saved ${res.data.items.length} resumes.`)
      } else {
        setStatusMessage('There are no resumes to save yet.')
      }
    } catch (err) {
      setStatusMessage(`Export failed: ${(err as Error).message}`)
    } finally {
      setIsExportingResumes(false)
    }
  }

  const handleExportPortfolios = async () => {
    setIsExportingPortfolios(true)
    setStatusMessage(null)
    try {
      const res = await adminService.getPortfolios({ page: 1, pageSize: 500 })
      if (res.data?.items && res.data.items.length > 0) {
        adminService.exportPortfoliosCsv(res.data.items)
        setStatusMessage(`Saved ${res.data.items.length} portfolios.`)
      } else {
        setStatusMessage('There are no portfolios to save yet.')
      }
    } catch (err) {
      setStatusMessage(`Export failed: ${(err as Error).message}`)
    } finally {
      setIsExportingPortfolios(false)
    }
  }

  const handleExportSummary = () => {
    if (!stats) {
      alert('Stats are still loading. Please try again.')
      return
    }
    setIsExportingSummary(true)
    try {
      adminService.exportSummaryReportCsv(stats)
      setStatusMessage('Saved the summary.')
    } finally {
      setIsExportingSummary(false)
    }
  }

  const files: Array<{
    title: string
    text: string
    icon: React.ComponentType<{ className?: string }>
    tint: Tint
    onDownload: () => void
    isBusy: boolean
    disabled?: boolean
  }> = [
    {
      title: 'Summary',
      text: 'Users, resumes, portfolios and downloads in one short sheet.',
      icon: FileSpreadsheet,
      tint: 'navy',
      onDownload: handleExportSummary,
      isBusy: isExportingSummary,
      disabled: !stats,
    },
    {
      title: 'Users',
      text: 'Name, email, join date and how much each person has made.',
      icon: Users,
      tint: 'blue',
      onDownload: handleExportUsers,
      isBusy: isExportingUsers,
    },
    {
      title: 'Resumes',
      text: 'Title, template, owner and dates. The resume text is not included.',
      icon: FileText,
      tint: 'amber',
      onDownload: handleExportResumes,
      isBusy: isExportingResumes,
    },
    {
      title: 'Portfolios',
      text: 'Title, link, theme, owner, and whether it is live.',
      icon: Globe,
      tint: 'teal',
      onDownload: handleExportPortfolios,
      isBusy: isExportingPortfolios,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Downloads" subtitle="Save your site's data as CSV files that open in Excel or Google Sheets." />

      {statusMessage && (
        <p role="status" className="rounded-2xl border border-[#CBD9F2] bg-[#EAF1FF] p-4 text-sm text-[#14214F]">
          {statusMessage}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {files.map(({ title, text, icon: Icon, tint, onDownload, isBusy, disabled }) => (
          <div key={title} className="flex flex-col gap-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${TINTS[tint]}`}>
                <Icon className="size-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-[#14214F]">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-[#475569]">{text}</p>
              </div>
            </div>
            <Button
              variant="secondary"
              className="mt-auto self-start"
              onClick={onDownload}
              disabled={isBusy || disabled}
              leftIcon={<Download className="size-4" />}
            >
              {isBusy ? 'Preparing…' : 'Download CSV'}
            </Button>
          </div>
        ))}
      </div>

      <p className="text-sm text-[#64748B]">
        Each file holds up to 500 rows. These files have people&rsquo;s names and emails, so keep them private.
      </p>
    </div>
  )
}
