import React, { useState, useEffect, useCallback } from 'react'
import {
  Search,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  FileText,
  User,
  Globe,
  CheckCircle2,
  XCircle,
  Code,
  X,
} from 'lucide-react'
import { Button } from '../../../components/ui/Button.tsx'
import { PageHeader } from './AdminUI.tsx'
import { adminService, type AdminAuditLogItem, type PaginatedResult } from '../../../services/adminService.ts'

/** "delete_resume" reads as "Delete resume". */
const actionName = (action: string) => action.charAt(0).toUpperCase() + action.slice(1).replaceAll('_', ' ')

interface AdminAuditLogsViewProps {
  globalSearch?: string
}

export const AdminAuditLogsView: React.FC<AdminAuditLogsViewProps> = ({ globalSearch }) => {
  const [data, setData] = useState<PaginatedResult<AdminAuditLogItem> | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isTableMissing, setIsTableMissing] = useState(false)

  const [searchTerm, setSearchTerm] = useState(globalSearch || '')
  const [actionFilter, setActionFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 15

  const [selectedLog, setSelectedLog] = useState<AdminAuditLogItem | null>(null)

  useEffect(() => {
    if (globalSearch !== undefined && globalSearch !== searchTerm) {
      setSearchTerm(globalSearch)
      setCurrentPage(1)
    }
  }, [globalSearch])

  const fetchLogs = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    const res = await adminService.getAuditLogs({
      search: searchTerm,
      actionFilter,
      page: currentPage,
      pageSize,
    })

    const rawErrorMsg = res.error
      ? typeof (res.error as any).message === 'string'
        ? (res.error as any).message
        : String(res.error)
      : ''
    const looksLikeMissingTable =
      res.isTableMissing ||
      rawErrorMsg.toLowerCase().includes('schema cache') ||
      rawErrorMsg.toLowerCase().includes('admin_audit_logs') ||
      rawErrorMsg.toLowerCase().includes('does not exist') ||
      rawErrorMsg.includes('PGRST205') ||
      rawErrorMsg.includes('PGRST204') ||
      rawErrorMsg.includes('PGRST202') ||
      rawErrorMsg.includes('42P01')

    if (looksLikeMissingTable) {
      setIsTableMissing(true)
      setError(null)
      setData(res.data)
    } else if (res.error) {
      setIsTableMissing(false)
      setError(rawErrorMsg || 'Failed to fetch audit logs')
    } else {
      setIsTableMissing(false)
      setError(null)
      setData(res.data)
    }
    setIsLoading(false)
  }, [searchTerm, actionFilter, currentPage])

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchLogs()
  }

  const getTargetIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'resume':
        return <FileText className="w-3.5 h-3.5 text-blue-600" />
      case 'portfolio':
        return <Globe className="w-3.5 h-3.5 text-emerald-600" />
      case 'user':
        return <User className="w-3.5 h-3.5 text-blue-600" />
      default:
        return <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Admin history" subtitle="What was changed from this admin area, and when.">
        <Button variant="secondary" onClick={fetchLogs} disabled={isLoading} leftIcon={<RefreshCw className={`size-4 ${isLoading ? 'animate-spin' : ''}`} />}>
          Refresh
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
            placeholder="Search the history"
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 placeholder:text-slate-500"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value)
              setCurrentPage(1)
            }}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
          >
            <option value="all">All changes</option>
            <option value="delete_resume">Resume deleted</option>
            <option value="unpublish_portfolio">Portfolio taken offline</option>
            <option value="delete_portfolio">Portfolio deleted</option>
          </select>
        </div>
      </div>

      {isTableMissing && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          The saved history could not be read, so this list only has changes made in this browser.
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <div className="flex-1">
            <span className="font-semibold">Unable to fetch audit logs:</span> {error}
          </div>
          <button
            onClick={fetchLogs}
            className="px-3 py-1 bg-white border border-rose-300 rounded-lg text-rose-700 font-medium text-sm hover:bg-rose-100/50 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Audit Logs Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 font-semibold">
                <th className="whitespace-nowrap py-3 px-4">Change</th>
                <th className="whitespace-nowrap py-3 px-4">On</th>
                <th className="whitespace-nowrap py-3 px-4">Done by</th>
                <th className="whitespace-nowrap py-3 px-4">Result</th>
                <th className="whitespace-nowrap py-3 px-4">When</th>
                <th className="whitespace-nowrap py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3.5 px-4"><div className="w-28 h-5 bg-slate-200 rounded-full" /></td>
                    <td className="py-3.5 px-4"><div className="w-32 h-4 bg-slate-200 rounded" /></td>
                    <td className="py-3.5 px-4"><div className="w-28 h-4 bg-slate-200 rounded" /></td>
                    <td className="py-3.5 px-4"><div className="w-16 h-5 bg-slate-200 rounded-full" /></td>
                    <td className="py-3.5 px-4"><div className="w-24 h-4 bg-slate-200 rounded" /></td>
                    <td className="py-3.5 px-4 text-right"><div className="w-12 h-6 bg-slate-200 rounded ml-auto" /></td>
                  </tr>
                ))
              ) : !data?.items.length ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <ShieldCheck className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    <p className="font-medium text-slate-700 text-sm">No audit logs recorded</p>
                    <p className="text-sm text-slate-500 mt-1">
                      Administrative mutations will automatically generate records here.
                    </p>
                  </td>
                </tr>
              ) : (
                data.items.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                    onClick={() => setSelectedLog(log)}
                  >
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-900 text-xs bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                        {actionName(log.action)}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        {getTargetIcon(log.targetType)}
                        <span className="capitalize font-medium text-slate-700">{log.targetType}</span>
                        {log.targetId && (
                          <span className="text-xs text-slate-500 truncate max-w-[120px]">
                            ({log.targetId.slice(0, 8)}...)
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800">{log.adminName}</div>
                      <div className="text-xs text-slate-500">{log.adminEmail}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      {log.outcome === 'success' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          Done
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          <XCircle className="w-3 h-3" />
                          {log.outcome === 'denied' ? 'Not allowed' : 'Failed'}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 text-xs">
                      {new Date(log.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>

                    <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="px-2.5 py-1 text-slate-600 hover:text-blue-600 font-medium rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
                      >
                        Details
                      </button>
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
              of <span className="font-semibold text-slate-700">{data.total}</span> audit records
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

      {/* Metadata Inspector Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1433]/50 animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg p-6 animate-scale-up space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Code className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{actionName(selectedLog.action)}</h3>
                  <span className="text-xs text-slate-500">Record {selectedLog.id}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="grid gap-3 sm:grid-cols-2 [&>div]:min-w-0 [&>div]:break-words">
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <span className="text-slate-500 block mb-0.5">Done by</span>
                  <span className="font-semibold text-slate-900 block">{selectedLog.adminName}</span>
                  <span className="text-xs text-slate-500">{selectedLog.adminEmail}</span>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <span className="text-slate-500 block mb-0.5">On</span>
                  <span className="font-semibold text-slate-900 block capitalize">{selectedLog.targetType}</span>
                  <span className="text-xs text-slate-500 truncate block select-all">
                    {selectedLog.targetId || 'N/A'}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-slate-500 font-medium block mb-1">More details</span>
                <pre className="p-3.5 bg-slate-900 text-emerald-400 rounded-xl text-xs overflow-x-auto max-h-56 leading-relaxed border border-slate-800">
                  {JSON.stringify(selectedLog.metadata, null, 2)}
                </pre>
              </div>

              <div className="flex items-center justify-between text-slate-500 text-xs pt-2">
                <span>When</span>
                <span>{new Date(selectedLog.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-medium text-sm hover:bg-slate-200 transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
