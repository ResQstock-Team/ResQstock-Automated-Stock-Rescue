import { useMemo, useState } from 'react'
import { Search, RefreshCw, ChevronRight, Boxes, PackageSearch } from 'lucide-react'
import StatusBadge from '../StatusBadge'
import EmptyState from '../EmptyState'
import FreshnessBar from './FreshnessBar'
import BatchDrawer from './BatchDrawer'
import {
  daysRemaining,
  describeDaysLeft,
  formatDate,
  formatMoney,
  formatNumber,
  shelfLifeDays,
  URGENCY_STYLES,
} from '../../utils/batch'

const FILTERS = [
  { key: 'all', label: 'All', match: () => true },
  { key: 'active', label: 'Active', match: (b) => b.status === 'ACTIVE' },
  {
    key: 'expiring',
    label: 'Expiring Soon',
    match: (b) => ['WARNING', 'CRITICAL', 'DONATION_READY'].includes(b.status),
  },
  { key: 'expired', label: 'Expired', match: (b) => b.status === 'EXPIRED' },
  { key: 'depleted', label: 'Depleted', match: (b) => b.status === 'DEPLETED' },
]

const COLUMNS = ['Batch Code', 'Product', 'Expiry', 'Days Left', 'Qty', 'Discount', 'Price', 'Status']

function SkeletonRows() {
  return Array.from({ length: 5 }, (_, i) => (
    <tr key={i} className="border-b border-line/70">
      {COLUMNS.map((c) => (
        <td key={c} className="px-4 py-4">
          <div className="skeleton h-4 w-full max-w-[90px]" />
        </td>
      ))}
      <td />
    </tr>
  ))
}

export default function InventoryTable({ batches, loading, onRefresh, onGoInward }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)

  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f.key, batches.filter(f.match).length])),
    [batches],
  )

  const rows = useMemo(() => {
    const active = FILTERS.find((f) => f.key === filter) || FILTERS[0]
    const q = query.trim().toLowerCase()
    return batches.filter((b) => {
      if (!active.match(b)) return false
      if (!q) return true
      return [b.batchCode, b.product?.name, b.product?.sku].some((v) =>
        String(v || '').toLowerCase().includes(q),
      )
    })
  }, [batches, filter, query])

  const clearFilters = () => {
    setQuery('')
    setFilter('all')
  }

  const hasBatches = batches.length > 0

  return (
    <div className="card overflow-hidden !p-0">
      <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="input pl-9"
            placeholder="Search batch code or product"
            aria-label="Search batches"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter batches">
            {FILTERS.map((f) => {
              const isActive = filter === f.key
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  aria-pressed={isActive}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                    isActive
                      ? 'bg-forest/10 text-forest'
                      : 'bg-stone-100 text-muted hover:bg-stone-200/70 hover:text-ink'
                  }`}
                >
                  {f.label}
                  <span className="num text-[11px] opacity-70">{counts[f.key]}</span>
                </button>
              )
            })}
          </div>

          <button type="button" onClick={onRefresh} disabled={loading} className="btn-secondary !px-3 !py-1.5 text-xs">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {!loading && rows.length === 0 ? (
        hasBatches ? (
          <EmptyState
            icon={PackageSearch}
            title="No batches match your filters"
            description="Try a different search term or switch back to all batches."
            actionLabel="Clear Filters"
            onAction={clearFilters}
          />
        ) : (
          <EmptyState
            icon={Boxes}
            title="No inventory yet"
            description="Add your first batch to start tracking freshness, pricing and rescue opportunities."
            actionLabel="Inward a Batch"
            onAction={onGoInward}
          />
        )
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="border-b border-line bg-canvas/60 text-left text-[11px] font-semibold uppercase tracking-wide text-muted">
                {COLUMNS.map((c) => (
                  <th key={c} scope="col" className="px-4 py-3">
                    {c}
                  </th>
                ))}
                <th scope="col" className="w-8 px-2 py-3">
                  <span className="sr-only">Details</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonRows />
              ) : (
                rows.map((b) => {
                  const days = daysRemaining(b.expiryDate)
                  const shelfLife = shelfLifeDays(b.manufactureDate, b.expiryDate)
                  const { label, urgency } = describeDaysLeft(days)
                  const discount = Number(b.currentDiscountPct) || 0
                  return (
                    <tr
                      key={b.batchId}
                      tabIndex={0}
                      onClick={() => setSelected(b)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelected(b)
                        }
                      }}
                      className="group cursor-pointer border-b border-line/70 transition-colors duration-200 last:border-b-0 hover:bg-canvas/70"
                    >
                      <td className="num px-4 py-3.5 text-[13px] font-medium text-ink">{b.batchCode}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-ink">{b.product?.name || '—'}</p>
                        <p className="num mt-0.5 text-[11px] text-muted">{b.product?.sku}</p>
                      </td>
                      <td className="num whitespace-nowrap px-4 py-3.5 text-[13px] text-ink">
                        {formatDate(b.expiryDate)}
                      </td>
                      <td className="w-36 px-4 py-3.5">
                        <span
                          className={`num inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${URGENCY_STYLES[urgency].bg} ${URGENCY_STYLES[urgency].text}`}
                        >
                          {label}
                        </span>
                        <div className="mt-2">
                          <FreshnessBar daysLeft={days} shelfLife={shelfLife} />
                        </div>
                      </td>
                      <td className="num px-4 py-3.5 text-[13px] text-ink">
                        <span className="font-semibold">{formatNumber(b.availableQuantity)}</span>
                        <span className="text-muted"> / {formatNumber(b.initialQuantity)}</span>
                      </td>
                      <td className="num px-4 py-3.5 text-[13px] text-ink">
                        {discount > 0 ? `${discount.toFixed(0)}%` : <span className="text-muted">—</span>}
                      </td>
                      <td className="num whitespace-nowrap px-4 py-3.5 text-[13px] font-semibold text-ink">
                        {formatMoney(b.currentPrice)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="px-2 py-3.5 text-stone-300 transition-colors duration-200 group-hover:text-forest">
                        <ChevronRight size={16} />
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {!loading && rows.length > 0 && (
        <div className="border-t border-line px-4 py-3 text-xs text-muted">
          Showing <span className="num font-semibold text-ink">{rows.length}</span> of{' '}
          <span className="num font-semibold text-ink">{batches.length}</span> batches · Select a row for details
        </div>
      )}

      <BatchDrawer batch={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
