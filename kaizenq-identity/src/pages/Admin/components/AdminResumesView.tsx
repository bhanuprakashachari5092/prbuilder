import React, { useState, useEffect, useCallback } from 'react'
import {
  Search,
  Download,
  FileText,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  Eye,
  X,
  User,
} from 'lucide-react'
import { Button } from '../../../components/ui/Button.tsx'
import { PageHeader } from './AdminUI.tsx'
import { adminService, type AdminResumeItem, type PaginatedResult } from '../../../services/adminService.ts'
import type { AdminConfirmationModalState } from '../types.ts'

interface AdminResumesViewProps {
  onOpenConfirmation: (state: AdminConfirmationModalState) => void
  onNavigateToUser?: (userId: string) => void
  globalSearch?: string
  initialResumeId?: string | null
}

export const AdminResumesView: React.FC<AdminResumesViewProps> = ({
  onOpenConfirmation,
  onNavigateToUser,
  globalSearch,
  initialResumeId,
}) => {
  const [data, setData] = useState<PaginatedResult<AdminResumeItem> | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [searchTerm, setSearchTerm] = useState(globalSearch || '')
  const [templateFilter, setTemplateFilter] = useState('all')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 12

  const [selectedResume, setSelectedResume] = useState<AdminResumeItem | null>(null)

  useEffect(() => {
    if (globalSearch !== undefined && globalSearch !== searchTerm) {
      setSearchTerm(globalSearch)
      setCurrentPage(1)
    }
  }, [globalSearch])

  const fetchResumes = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    const res = await adminService.getResumes({
      search: searchTerm,
      templateFilter,
      sortBy,
      sortDir,
      page: currentPage,
      pageSize,
    })

    if (res.error) {
      setError(res.error.message || 'Failed to fetch resumes directory')
    } else {
      setData(res.data)
      if (initialResumeId && res.data?.items) {
        const found = res.data.items.find((item) => item.id === initialResumeId)
        if (found) setSelectedResume(found)
      }
    }
    setIsLoading(false)
  }, [searchTerm, templateFilter, sortBy, sortDir, currentPage, initialResumeId])

  useEffect(() => {
    fetchResumes()
  }, [fetchResumes])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchResumes()
  }

  const handleDeleteResume = (resume: AdminResumeItem) => {
    onOpenConfirmation({
      isOpen: true,
      title: 'Delete this resume?',
      message: `"${resume.title}" by ${resume.ownerName} will be removed. You cannot undo this.`,
      confirmLabel: 'Delete resume',
      confirmVariant: 'danger',
      onConfirm: async () => {
        const res = await adminService.deleteResume(
          resume.id,
          `Administrative removal of resume ${resume.id} (${resume.title})`,
        )
        if (res.error) {
          alert(`Failed to delete resume: ${res.error.message}`)
        } else {
          await fetchResumes()
          if (selectedResume?.id === resume.id) {
            setSelectedResume(null)
          }
        }
      },
    })
  }

  const handleExportCsv = () => {
    if (data?.items && data.items.length > 0) {
      adminService.exportResumesCsv(data.items)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Resumes" subtitle="Every resume saved on the site.">
        <Button variant="secondary" onClick={fetchResumes} disabled={isLoading} leftIcon={<RefreshCw className={`size-4 ${isLoading ? 'animate-spin' : ''}`} />}>
          Refresh
        </Button>
        <Button onClick={handleExportCsv} disabled={!data?.items.length} leftIcon={<Download className="size-4" />}>
          Download CSV
        </Button>
      </PageHeader>

      {/* Search and Filters Bar */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 flex flex-col md:flex-row items-center gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by title, name or email"
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 placeholder:text-slate-500"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={templateFilter}
            onChange={(e) => {
              setTemplateFilter(e.target.value)
              setCurrentPage(1)
            }}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
          >
            <option value="all">All templates</option>
            <option value="classic">Classic</option>
            <option value="modern">Modern</option>
            <option value="technical">Technical</option>
            <option value="minimal">Minimal</option>
            <option value="classic-ats">Classic ATS</option>
            <option value="modern-professional">Modern Professional</option>
          </select>

          <select
            value={`${sortBy}:${sortDir}`}
            onChange={(e) => {
              const [sb, sd] = e.target.value.split(':')
              setSortBy(sb)
              setSortDir(sd as 'asc' | 'desc')
              setCurrentPage(1)
            }}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
          >
            <option value="created_at:desc">Newest first</option>
            <option value="created_at:asc">Oldest first</option>
            <option value="updated_at:desc">Recently changed</option>
            <option value="title:asc">Title (A-Z)</option>
            <option value="owner:asc">Owner Name (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <div className="flex-1">
            <span className="font-semibold">Unable to query resumes:</span> {error}
          </div>
          <button
            onClick={fetchResumes}
            className="px-3 py-1 bg-white border border-rose-300 rounded-lg text-rose-700 font-medium text-sm hover:bg-rose-100/50 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Resumes Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 font-semibold">
                <th className="whitespace-nowrap py-3 px-4">Resume</th>
                <th className="whitespace-nowrap py-3 px-4">Owner</th>
                <th className="whitespace-nowrap py-3 px-4">Template</th>
                <th className="whitespace-nowrap py-3 px-4">Sections</th>
                <th className="whitespace-nowrap py-3 px-4">Created</th>
                <th className="whitespace-nowrap py-3 px-4">Last changed</th>
                <th className="whitespace-nowrap py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3.5 px-4"><div className="w-36 h-4 bg-slate-200 rounded" /></td>
                    <td className="py-3.5 px-4"><div className="w-32 h-4 bg-slate-200 rounded" /></td>
                    <td className="py-3.5 px-4"><div className="w-20 h-5 bg-slate-200 rounded-full" /></td>
                    <td className="py-3.5 px-4"><div className="w-12 h-4 bg-slate-200 rounded" /></td>
                    <td className="py-3.5 px-4"><div className="w-20 h-3 bg-slate-200 rounded" /></td>
                    <td className="py-3.5 px-4"><div className="w-20 h-3 bg-slate-200 rounded" /></td>
                    <td className="py-3.5 px-4 text-right"><div className="w-16 h-7 bg-slate-200 rounded ml-auto" /></td>
                  </tr>
                ))
              ) : !data?.items.length ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    <p className="font-medium text-slate-700 text-sm">No resumes found</p>
                    <p className="text-sm text-slate-500 mt-1">
                      Try another search, or change the filter.
                    </p>
                  </td>
                </tr>
              ) : (
                data.items.map((resume) => (
                  <tr
                    key={resume.id}
                    className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                    onClick={() => setSelectedResume(resume)}
                  >
                    <td className="py-3.5 px-4 font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>{resume.title}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800">{resume.ownerName}</div>
                      <div className="text-xs text-slate-500">{resume.ownerEmail}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                        {resume.selectedTemplate}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-700">{resume.sectionCount}</span>
                      <span className="text-xs text-slate-500 ml-1">{resume.sectionCount === 1 ? 'section' : 'sections'}</span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 text-xs">
                      {resume.createdAt ? new Date(resume.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 text-xs">
                      {resume.updatedAt ? new Date(resume.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </td>

                    <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedResume(resume)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
                          title="See details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteResume(resume)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                          title="Delete resume"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {data && data.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between text-sm text-slate-500">
            <div>
              Showing <span className="font-semibold text-slate-700">{(data.page - 1) * data.pageSize + 1}</span> to{' '}
              <span className="font-semibold text-slate-700">
                {Math.min(data.page * data.pageSize, data.total)}
              </span>{' '}
              of <span className="font-semibold text-slate-700">{data.total}</span> resumes
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={data.page <= 1}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 py-1 font-medium text-slate-700">
                Page {data.page} of {data.totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(data.totalPages, p + 1))}
                disabled={data.page >= data.totalPages}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Resume Metadata Modal */}
      {selectedResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1433]/50 animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg p-6 animate-scale-up space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{selectedResume.title}</h3>
                  <span className="text-xs text-slate-500">ID: {selectedResume.id}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedResume(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Owner</span>
                  <span className="font-semibold text-slate-800">{selectedResume.ownerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Email</span>
                  <span className="text-slate-700">{selectedResume.ownerEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">User ID</span>
                  <span className="text-xs text-slate-600 select-all">{selectedResume.userId}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-500 block mb-1">Template</span>
                  <span className="font-semibold text-slate-900 text-sm">{selectedResume.selectedTemplate}</span>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-500 block mb-1">Sections filled in</span>
                  <span className="font-semibold text-slate-900 text-sm">{selectedResume.sectionCount}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>Created</span>
                  <span className="font-medium">{new Date(selectedResume.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Last changed</span>
                  <span className="font-medium">{new Date(selectedResume.updatedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  The text of the resume is private, so it is not shown here.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  setSelectedResume(null)
                  if (onNavigateToUser) onNavigateToUser(selectedResume.userId)
                }}
                className="px-3.5 py-2 rounded-xl text-blue-600 hover:bg-blue-50 font-medium text-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                See this user
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedResume(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-medium text-sm hover:bg-slate-200 transition-all cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => handleDeleteResume(selectedResume)}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white font-medium text-sm hover:bg-rose-700 transition-all cursor-pointer"
                >
                  Delete resume
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
