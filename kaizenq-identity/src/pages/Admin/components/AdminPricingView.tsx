import React, { useState, useEffect, useCallback } from 'react'
import {
  IndianRupee,
  PackageCheck,
  CheckCircle2,
  RefreshCw,
  Search,
  Edit2,
  AlertCircle,
  TrendingUp,
  X,
} from 'lucide-react'
import { Button } from '../../../components/ui/Button.tsx'
import { PageHeader, Panel, StatCard, rupees } from './AdminUI.tsx'
import {
  paymentService,
  type AdminProductRow,
} from '../../../services/paymentService.ts'

/** Add-on ideas that can be put on sale from this page. */
const ADDON_IDEAS: Array<{ blurb: string; product: Omit<AdminProductRow, 'createdAt' | 'updatedAt'> }> = [
  {
    blurb: 'Use your own font files on a resume.',
    product: {
      id: 'draft-custom-fonts',
      productId: 'draft-custom-fonts',
      name: 'Custom Font File Upload',
      title: 'Custom Font File Upload (.woff2 / .ttf)',
      description: 'Upload custom brand typography fonts',
      category: 'resume_addon',
      targetId: 'custom-fonts',
      pricePaise: 4900,
      priceRupees: 49,
      currency: 'INR',
      isActive: false,
      salesCount: 0,
      totalRevenuePaise: 0,
      totalRevenueRupees: 0,
      entitlementKey: 'addon:custom_fonts',
    },
  },
  {
    blurb: 'Change the look of a portfolio with your own CSS.',
    product: {
      id: 'draft-custom-css',
      productId: 'draft-custom-css',
      name: 'Custom CSS Stylesheet Injection',
      title: 'Custom CSS Stylesheet Injection',
      description: 'Custom CSS override stylesheet editor',
      category: 'portfolio_addon',
      targetId: 'custom-css',
      pricePaise: 9900,
      priceRupees: 99,
      currency: 'INR',
      isActive: false,
      salesCount: 0,
      totalRevenuePaise: 0,
      totalRevenueRupees: 0,
      entitlementKey: 'addon:custom_css',
    },
  },
  {
    blurb: 'A person checks the resume within 24 hours.',
    product: {
      id: 'draft-recruiter-review',
      productId: 'draft-recruiter-review',
      name: 'Priority Recruiter Review Pass',
      title: 'Priority Recruiter Review Pass',
      description: 'Human recruiter review within 24 hours',
      category: 'service',
      targetId: 'recruiter-review',
      pricePaise: 14900,
      priceRupees: 149,
      currency: 'INR',
      isActive: false,
      salesCount: 0,
      totalRevenuePaise: 0,
      totalRevenueRupees: 0,
      entitlementKey: 'service:recruiter_review',
    },
  },
]

export const AdminPricingView: React.FC = () => {
  const [products, setProducts] = useState<AdminProductRow[]>(() =>
    paymentService.getDefaultPricingCatalog(),
  )
  const [loading, setLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  // Edit Price Modal
  const [editingProduct, setEditingProduct] = useState<AdminProductRow | null>(null)
  const [editPriceRupees, setEditPriceRupees] = useState<string>('')
  const [editReason, setEditReason] = useState<string>('')
  const [isUpdating, setIsUpdating] = useState<boolean>(false)
  const [editError, setEditError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const loadCatalog = useCallback(async () => {
    try {
      setLoading(true)
      const res = await paymentService.getAdminPricingCatalog()
      if (res.data && res.data.length > 0) {
        setProducts(res.data)
      } else {
        setProducts(paymentService.getDefaultPricingCatalog())
      }
    } catch (err) {
      console.warn('Error loading admin pricing catalog:', err)
      setProducts(paymentService.getDefaultPricingCatalog())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCatalog()

    const unsubscribe = paymentService.subscribeToRevenueUpdates(() => {
      loadCatalog()
    })

    return () => {
      unsubscribe()
    }
  }, [loadCatalog])

  const handleOpenEditModal = (p: AdminProductRow) => {
    setEditingProduct(p)
    setEditPriceRupees(((p.pricePaise || 0) / 100).toString())
    setEditReason('')
    setEditError(null)
  }

  const handleCloseEditModal = () => {
    setEditingProduct(null)
    setEditError(null)
  }

  const handleSavePrice = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingProduct) return

    const parsedRupees = parseFloat(editPriceRupees)
    if (isNaN(parsedRupees) || parsedRupees < 0) {
      setEditError('Price must be a valid positive number.')
      return
    }

    const newPaise = Math.round(parsedRupees * 100)
    if (!editReason.trim()) {
      setEditError('An audit justification reason is required for security.')
      return
    }

    setIsUpdating(true)
    setEditError(null)

    const res = await paymentService.updateProductPrice(
      editingProduct.productId || editingProduct.id,
      newPaise,
      editReason.trim(),
    )

    if (res.error) {
      setEditError(res.error.message)
      setIsUpdating(false)
      return
    }

    setIsUpdating(false)
    setSuccessMsg(`Successfully updated price for ${editingProduct.title || editingProduct.name} to ₹${parsedRupees.toFixed(2)}.`)
    setTimeout(() => setSuccessMsg(null), 4000)
    handleCloseEditModal()
    loadCatalog()
  }

  const handleToggleStatus = async (p: AdminProductRow) => {
    const newStatus = !p.isActive
    const res = await paymentService.toggleProductStatus(p.productId || p.id, newStatus)
    if (res.error) {
      alert(`Failed to update product status: ${res.error.message}`)
      return
    }
    setSuccessMsg(`${p.title || p.name} is now ${newStatus ? 'on sale' : 'off sale'}.`)
    setTimeout(() => setSuccessMsg(null), 3000)
    loadCatalog()
  }

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    const titleStr = (p.title || p.name || '').toLowerCase()
    const idStr = (p.productId || p.id || '').toLowerCase()
    const keyStr = (p.entitlementKey || '').toLowerCase()
    const query = searchQuery.trim().toLowerCase()

    const matchesSearch =
      !query || titleStr.includes(query) || idStr.includes(query) || keyStr.includes(query)

    const catStr = (p.category || '').toLowerCase()
    const matchesCategory =
      categoryFilter === 'all' || catStr === categoryFilter.toLowerCase()

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && p.isActive) ||
      (statusFilter === 'inactive' && !p.isActive)

    return matchesSearch && matchesCategory && matchesStatus
  })

  // KPI calculations
  const totalProducts = products.length
  const activeProducts = products.filter((p) => p.isActive).length
  const totalVerifiedRevenuePaise = products.reduce((acc, p) => acc + (p.totalRevenuePaise || 0), 0)
  const totalSalesCount = products.reduce((acc, p) => acc + (p.salesCount || 0), 0)
  const allAccessProduct = products.find((p) => (p.productId || p.id) === 'pro-all-access-pass')
  const modernProProduct = products.find((p) => (p.productId || p.id) === 'pro-template-modern-professional')
  const techProduct = products.find((p) => (p.productId || p.id) === 'pro-template-technical')
  const creativeProduct = products.find((p) => (p.productId || p.id) === 'pro-theme-creative')
  const modernCleanProduct = products.find((p) => (p.productId || p.id) === 'pro-theme-modern')
  const customDomainProduct = products.find((p) => (p.productId || p.id) === 'custom-domain-pass')

  const resumeSumRupees = ((modernProProduct?.pricePaise || 19900) + (techProduct?.pricePaise || 19900)) / 100
  const portfolioSumRupees = ((creativeProduct?.pricePaise || 29900) + (modernCleanProduct?.pricePaise || 29900)) / 100
  const domainPassRupees = (customDomainProduct?.pricePaise || 49900) / 100
  const componentTotalRupees = resumeSumRupees + portfolioSumRupees + domainPassRupees
  const allAccessPassRupees = (allAccessProduct?.pricePaise || 99900) / 100
  const bundleSavingsRupees = Math.max(0, componentTotalRupees - allAccessPassRupees)

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <PageHeader title="Prices" subtitle="What each paid item costs, and whether customers can buy it.">
        <Button
          variant="secondary"
          onClick={loadCatalog}
          disabled={loading}
          leftIcon={<RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />}
        >
          Refresh
        </Button>
      </PageHeader>

      {/* Success Notification */}
      {successMsg && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-800 animate-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 [&>:first-child]:col-span-2 sm:[&>:first-child]:col-span-1">
        <StatCard label="Items" value={totalProducts} note={`${activeProducts} on sale`} icon={PackageCheck} tint="blue" />
        <StatCard label="Sold" value={totalSalesCount} icon={TrendingUp} tint="teal" />
        <StatCard label="Earned" value={rupees(totalVerifiedRevenuePaise / 100)} icon={IndianRupee} tint="violet" />
      </div>

      <div className="rounded-2xl border border-[#CBD9F2] bg-[#EAF1FF] p-4 text-sm leading-relaxed text-[#334155] sm:p-5 sm:text-base">
        <strong className="text-[#14214F]">All-Access Pass: {rupees(allAccessPassRupees)}.</strong> The two resume templates (
        {rupees(resumeSumRupees)}), two portfolio themes ({rupees(portfolioSumRupees)}) and custom domain ({rupees(domainPassRupees)})
        cost {rupees(componentTotalRupees)} when bought one by one, so the pass saves {rupees(bundleSavingsRupees)}.
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search items"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="all">All items</option>
            <option value="resume_template">Resume Templates</option>
            <option value="portfolio_theme">Portfolio Themes</option>
            <option value="domain_pass">Domain Passes</option>
            <option value="bundle">Bundles</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="all">On and off sale</option>
            <option value="active">On sale only</option>
            <option value="inactive">Off sale only</option>
          </select>
        </div>
      </div>

      {/* Products Catalog Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs">
              <tr>
                <th className="whitespace-nowrap px-5 py-3.5 font-semibold">Item</th>
                <th className="whitespace-nowrap px-4 py-3.5 font-semibold">Price</th>
                <th className="whitespace-nowrap px-4 py-3.5 font-semibold">Unlocks</th>
                <th className="whitespace-nowrap px-4 py-3.5 font-semibold text-center">Sold</th>
                <th className="whitespace-nowrap px-4 py-3.5 font-semibold">Earned</th>
                <th className="whitespace-nowrap px-4 py-3.5 font-semibold text-center">On sale</th>
                <th className="whitespace-nowrap px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500 text-sm">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
                      <span>Loading prices…</span>
                    </div>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500 text-sm space-y-2">
                    <p>No items found.</p>
                    {(searchQuery || categoryFilter !== 'all' || statusFilter !== 'all') && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSearchQuery('')
                          setCategoryFilter('all')
                          setStatusFilter('all')
                        }}
                        className="text-sm border-slate-200 mt-2"
                      >
                        Reset Filters
                      </Button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const priceRupees = (((p.pricePaise || 0)) / 100).toFixed(2)
                  const revenueRupees = (((p.totalRevenuePaise || 0)) / 100).toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                  })

                  return (
                    <tr key={p.productId || p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900">{p.title || p.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                          <span className="capitalize">{(p.category || 'product').replace('_', ' ')}</span>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="font-bold text-slate-900 font-mono text-sm">
                          ₹{priceRupees}
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-mono text-xs font-semibold">
                          {p.entitlementKey}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-center">
                        <span className="font-bold text-slate-800">{p.salesCount}</span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="font-semibold text-emerald-700 font-mono">
                          ₹{revenueRupees}
                        </div>
                      </td>

                      <td className="px-4 py-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(p)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                            p.isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                          }`}
                          title="Click to toggle status"
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              p.isActive ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                          {p.isActive ? 'On sale' : 'Off'}
                        </button>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenEditModal(p)}
                          leftIcon={<Edit2 className="w-3 h-3 text-blue-600" />}
                          className="text-sm border-slate-200 text-slate-700 hover:bg-slate-50"
                        >
                          Change price
                        </Button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Panel title="Ideas for new items" subtitle="Set a price to add one to the list above.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {ADDON_IDEAS.map(({ blurb, product }) => (
            <div key={product.id} className="flex flex-col rounded-xl border border-[#E2E8F0] p-4">
              <h3 className="font-semibold text-[#14214F]">{product.name}</h3>
              <p className="mt-1 mb-4 text-sm text-[#475569]">{blurb}</p>
              <Button
                variant="secondary"
                className="mt-auto"
                onClick={() => {
                  const now = new Date().toISOString()
                  handleOpenEditModal({ ...product, createdAt: now, updatedAt: now })
                }}
              >
                Set price (idea: {rupees(product.pricePaise / 100)})
              </Button>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Always free">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-medium text-[#14214F]">Resume templates</dt>
            <dd className="mt-1 text-[#475569]">Classic ATS, Minimal, Classic and Modern</dd>
          </div>
          <div>
            <dt className="font-medium text-[#14214F]">Portfolio themes</dt>
            <dd className="mt-1 text-[#475569]">Developer, Minimal and Midnight</dd>
          </div>
        </dl>
      </Panel>

      {/* Edit Price Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1433]/50 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/50">
              <div>
                <h3 className="text-base font-bold text-slate-900">Change price</h3>
                <p className="text-sm text-slate-500">{editingProduct.title}</p>
              </div>
              <button
                onClick={handleCloseEditModal}
                className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePrice} className="p-6 space-y-4 text-sm">
              {editError && (
                <div className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{editError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">
                  New price (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-500">
                    ₹
                  </span>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={editPriceRupees}
                    onChange={(e) => setEditPriceRupees(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">
                  Why are you changing it? <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  placeholder="e.g. Approved promotional pricing update for Q4 tech hiring season"
                  rows={3}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800 focus:outline-none focus:border-blue-500"
                />
                <p className="text-xs text-slate-500">Past orders keep the price they were paid at.</p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCloseEditModal}
                  className="border-slate-200 text-slate-600 hover:bg-slate-50 text-sm"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isUpdating}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm"
                >
                  {isUpdating ? 'Saving...' : 'Save price'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPricingView
