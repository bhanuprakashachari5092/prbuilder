import React, { useState, useEffect, useCallback } from 'react'
import {
  Search,
  Download,
  Shield,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  User,
  FileText,
  Globe,
  Calendar,
  Clock,
  X,
  AlertCircle,
  RefreshCw,
  ExternalLink,
} from 'lucide-react'
import { Button } from '../../../components/ui/Button.tsx'
import { PageHeader } from './AdminUI.tsx'
import { adminService, type AdminUserItem, type PaginatedResult, type AdminUserAssets } from '../../../services/adminService.ts'

interface AdminUsersViewProps {
  initialUserId?: string | null
  globalSearch?: string
  onNavigateToResumes?: (resumeId?: string) => void
  onNavigateToPortfolios?: (portfolioId?: string) => void
}

export const AdminUsersView: React.FC<AdminUsersViewProps> = ({
  initialUserId,
  globalSearch,
  onNavigateToResumes,
  onNavigateToPortfolios,
}) => {
  const [data, setData] = useState<PaginatedResult<AdminUserItem> | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters & search
  const [searchTerm, setSearchTerm] = useState(globalSearch || '')
  const [roleFilter, setRoleFilter] = useState('all')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 12

  // Profile Detail Drawer State
  const [selectedUser, setSelectedUser] = useState<AdminUserItem | null>(null)
  const [userAssets, setUserAssets] = useState<AdminUserAssets | null>(null)
  const [isAssetsLoading, setIsAssetsLoading] = useState(false)

  const fetchUsers = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    const res = await adminService.getUsers({
      search: searchTerm,
      roleFilter,
      sortBy,
      sortDir,
      page: currentPage,
      pageSize,
    })

    if (res.error) {
      setError(res.error.message || 'Failed to fetch users directory')
    } else {
      setData(res.data)
    }
    setIsLoading(false)
  }, [searchTerm, roleFilter, sortBy, sortDir, currentPage])

  useEffect(() => {
    if (globalSearch !== undefined && globalSearch !== searchTerm) {
      setSearchTerm(globalSearch)
      setCurrentPage(1)
    }
  }, [globalSearch])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  // Auto-select user when initialUserId is passed
  useEffect(() => {
    if (initialUserId && data?.items) {
      const match = data.items.find((u) => u.id === initialUserId)
      if (match) {
        setSelectedUser(match)
      }
    }
  }, [initialUserId, data?.items])

  // Fetch user specific resume and portfolio assets when drawer opens
  useEffect(() => {
    if (!selectedUser) {
      setUserAssets(null)
      return
    }

    let active = true
    setIsAssetsLoading(true)
    adminService.getUserAssets(selectedUser.id).then((res) => {
      if (active) {
        setUserAssets(res.data)
        setIsAssetsLoading(false)
      }
    })

    return () => {
      active = false
    }
  }, [selectedUser])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchUsers()
  }

  const handleExportCsv = () => {
    if (data?.items && data.items.length > 0) {
      adminService.exportUsersCsv(data.items)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Users" subtitle="Everyone who has signed up. Select a row to see their work.">
        <Button variant="secondary" onClick={fetchUsers} disabled={isLoading} leftIcon={<RefreshCw className={`size-4 ${isLoading ? 'animate-spin' : ''}`} />}>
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
            placeholder="Search by name or email"
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 placeholder:text-slate-500"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value)
              setCurrentPage(1)
            }}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
          >
            <option value="all">Everyone</option>
            <option value="admin">Admin only</option>
            <option value="user">Users only</option>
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
            <option value="name:asc">Name (A-Z)</option>
            <option value="resumes:desc">Most resumes</option>
            <option value="portfolios:desc">Most portfolios</option>
            <option value="activity:desc">Recently active</option>
          </select>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <div className="flex-1">
            <span className="font-semibold">The users did not load.</span> {error}
          </div>
          <button
            onClick={fetchUsers}
            className="px-3 py-1 bg-white border border-rose-300 rounded-lg text-rose-700 font-medium text-sm hover:bg-rose-100/50 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 font-semibold">
                <th className="whitespace-nowrap py-3 px-4">User</th>
                <th className="whitespace-nowrap py-3 px-4">Role</th>
                <th className="whitespace-nowrap py-3 px-4">Resumes</th>
                <th className="whitespace-nowrap py-3 px-4">Portfolios</th>
                <th className="whitespace-nowrap py-3 px-4">Joined</th>
                <th className="whitespace-nowrap py-3 px-4">Last active</th>
                <th className="whitespace-nowrap py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200" />
                        <div className="space-y-1.5">
                          <div className="w-28 h-3.5 bg-slate-200 rounded" />
                          <div className="w-36 h-3 bg-slate-100 rounded" />
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4"><div className="w-16 h-5 bg-slate-200 rounded-full" /></td>
                    <td className="py-3.5 px-4"><div className="w-8 h-4 bg-slate-200 rounded" /></td>
                    <td className="py-3.5 px-4"><div className="w-8 h-4 bg-slate-200 rounded" /></td>
                    <td className="py-3.5 px-4"><div className="w-20 h-3 bg-slate-200 rounded" /></td>
                    <td className="py-3.5 px-4"><div className="w-20 h-3 bg-slate-200 rounded" /></td>
                    <td className="py-3.5 px-4 text-right"><div className="w-16 h-7 bg-slate-200 rounded ml-auto" /></td>
                  </tr>
                ))
              ) : !data?.items.length ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <User className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    <p className="font-medium text-slate-700 text-sm">No users found</p>
                    <p className="text-sm text-slate-500 mt-1">
                      Try another search, or change the filter.
                    </p>
                  </td>
                </tr>
              ) : (
                data.items.map((user) => {
                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                      onClick={() => setSelectedUser(user)}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#EAF1FF] text-[#2563EB] font-bold flex items-center justify-center text-sm">
                            {user.displayName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                              {user.displayName}
                            </div>
                            <div className="text-slate-500 text-xs">
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {user.isAdmin ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 border border-blue-200">
                            <ShieldCheck className="w-3 h-3" />
                            Admin
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                            User
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-700">{user.resumeCount}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-slate-700">{user.portfolioCount}</span>
                          {user.publishedPortfolioCount > 0 && (
                            <span className="text-xs text-emerald-600 font-medium">
                              ({user.publishedPortfolioCount} live)
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 text-xs">
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 text-xs">
                        {user.lastActivity ? new Date(user.lastActivity).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </td>

                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedUser(user)}
                            className="px-2.5 py-1 text-slate-600 hover:text-blue-600 font-medium rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
                          >
                            Profile
                          </button>

                        </div>
                      </td>
                    </tr>
                  )
                })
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
              of <span className="font-semibold text-slate-700">{data.total}</span> users
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={data.page <= 1}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 py-1 font-medium text-slate-700">
                Page {data.page} of {data.totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(data.totalPages, p + 1))}
                disabled={data.page >= data.totalPages}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Profile Detail Drawer */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#0B1433]/50 transition-opacity animate-fade-in">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-slide-left border-l border-slate-200">
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                  {selectedUser.displayName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm leading-tight">
                    {selectedUser.displayName}
                  </h3>
                  <p className="text-slate-500 text-sm">{selectedUser.email}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
              {/* Profile Card */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">User ID</span>
                  <span className="text-xs text-slate-700 select-all">{selectedUser.id}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Role</span>
                  <span className={`px-2 py-0.5 rounded-full font-semibold text-xs ${
                    selectedUser.isAdmin ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {selectedUser.isAdmin ? 'Admin' : 'User'}
                  </span>
                </div>
                {selectedUser.headline && (
                  <div>
                    <span className="text-slate-500 font-medium block mb-1">Headline</span>
                    <p className="text-slate-800 italic bg-white p-2.5 rounded-lg border border-slate-200">
                      "{selectedUser.headline}"
                    </p>
                  </div>
                )}
              </div>

              {/* Assets & Usage Metrics */}
              <div>
                <h4 className="font-semibold text-slate-900 text-xs mb-3">
                  Their work
                </h4>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                    <div className="flex items-center gap-2 text-slate-500 mb-1">
                      <FileText className="w-3.5 h-3.5 text-blue-600" />
                      <span>Resumes</span>
                    </div>
                    <div className="text-lg font-bold text-slate-900">{selectedUser.resumeCount}</div>
                    <span className="text-xs text-slate-500">Saved resumes</span>
                  </div>

                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                    <div className="flex items-center gap-2 text-slate-500 mb-1">
                      <Globe className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Portfolios</span>
                    </div>
                    <div className="text-lg font-bold text-slate-900">{selectedUser.portfolioCount}</div>
                    <span className="text-xs text-emerald-600 font-medium">
                      {selectedUser.publishedPortfolioCount} live
                    </span>
                  </div>
                </div>

                {/* Detailed Assets Records Breakdown */}
                <div className="space-y-3">
                  {/* User's Resumes */}
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 text-xs flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-blue-600" />
                        Resumes
                      </span>
                      {onNavigateToResumes && (
                        <button
                          onClick={() => onNavigateToResumes()}
                          className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 cursor-pointer"
                        >
                          View in Resumes
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {isAssetsLoading ? (
                      <div className="py-2 text-slate-500 text-center animate-pulse">Loading documents...</div>
                    ) : !userAssets?.resumes.length ? (
                      <p className="text-slate-500 text-xs py-1 italic">No resumes yet.</p>
                    ) : (
                      <div className="divide-y divide-slate-100 max-h-32 overflow-y-auto">
                        {userAssets.resumes.map((res) => (
                          <div key={res.id} className="py-1.5 flex items-center justify-between text-xs">
                            <div className="truncate pr-2">
                              <span className="font-medium text-slate-800 block truncate">{res.title}</span>
                              <span className="text-xs text-slate-500">{res.template} • {new Date(res.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                            </div>
                            {onNavigateToResumes && (
                              <button
                                onClick={() => onNavigateToResumes(res.id)}
                                className="px-2 py-0.5 rounded bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-medium shrink-0 cursor-pointer"
                              >
                                Open
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* User's Portfolios */}
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 text-xs flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-emerald-600" />
                        Portfolios
                      </span>
                      {onNavigateToPortfolios && (
                        <button
                          onClick={() => onNavigateToPortfolios()}
                          className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1 cursor-pointer"
                        >
                          View in Portfolios
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {isAssetsLoading ? (
                      <div className="py-2 text-slate-500 text-center animate-pulse">Loading websites...</div>
                    ) : !userAssets?.portfolios.length ? (
                      <p className="text-slate-500 text-xs py-1 italic">No portfolios yet.</p>
                    ) : (
                      <div className="divide-y divide-slate-100 max-h-32 overflow-y-auto">
                        {userAssets.portfolios.map((port) => (
                          <div key={port.id} className="py-1.5 flex items-center justify-between text-xs">
                            <div className="truncate pr-2">
                              <span className="font-medium text-slate-800 block truncate">{port.title || 'Untitled Portfolio'}</span>
                              <span className="text-xs text-slate-500">
                                {port.slug ? `/${port.slug}` : 'draft'} • {port.theme}
                              </span>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold shrink-0 ${
                              port.status === 'published' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {port.status === 'published' ? 'Live' : 'Draft'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Timestamps */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5">
                <h4 className="font-semibold text-slate-900 text-xs mb-2">
                  Dates
                </h4>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <Calendar className="w-3.5 h-3.5" /> Joined
                  </span>
                  <span className="font-medium text-slate-700">
                    {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <Clock className="w-3.5 h-3.5" /> Profile changed
                  </span>
                  <span className="font-medium text-slate-700">
                    {selectedUser.updatedAt ? new Date(selectedUser.updatedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <Shield className="w-3.5 h-3.5" /> Last active
                  </span>
                  <span className="font-medium text-slate-700">
                    {selectedUser.lastActivity ? new Date(selectedUser.lastActivity).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                  </span>
                </div>
              </div>

            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-medium text-sm hover:bg-slate-100 transition-all cursor-pointer"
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
