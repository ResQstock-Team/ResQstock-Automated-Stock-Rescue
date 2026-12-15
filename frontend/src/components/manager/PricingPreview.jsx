import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { CalendarClock, Wallet, TrendingDown, Package } from 'lucide-react'
import EmptyState from '../EmptyState'
import {
  PRICING_TIERS,
  addDays,
  daysBetween,
  formatMoney,
  formatNumber,
  formatShortDate,
  parseLocalDate,
  tierPrice,
} from '../../utils/batch'

// Walks the batch's life day by day and groups it into the backend's pricing tiers.
function buildSchedule(mfg, shelfLife) {
  const steps = []
  PRICING_TIERS.forEach((tier) => {
    const firstDay = Math.max(0, shelfLife - tier.maxDays)
    const lastDay = shelfLife - tier.minDays
    if (lastDay < 0 || lastDay < firstDay) return
    steps.push({
      ...tier,
      startDate: addDays(mfg, firstDay),
      endDate: addDays(mfg, lastDay),
      days: lastDay - firstDay + 1,
    })
  })
  return steps
}

function rangeLabel(step) {
  return step.days === 1
    ? formatShortDate(step.startDate)
    : `${formatShortDate(step.startDate)} – ${formatShortDate(step.endDate)}`
}

export default function PricingPreview({ form, products }) {
  const product = products.find((p) => String(p.productId) === String(form.productId))
  const mfg = parseLocalDate(form.mfgDate)
  const exp = parseLocalDate(form.expDate)
  const quantity = Number(form.quantity) || 0
  const cost = Number(form.costPrice) || 0

  const shelfLife = mfg && exp ? daysBetween(mfg, exp) : null
  const validRange = shelfLife !== null && shelfLife > 0
  const totalValue = quantity * cost

  const schedule = useMemo(() => (validRange ? buildSchedule(mfg, shelfLife) : []), [validRange, mfg, shelfLife])
  const totalScheduledDays = schedule.reduce((sum, s) => sum + s.days, 0)

  return (
    <div className="card space-y-5 lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-ink">Live Preview</h2>
          <p className="text-xs text-muted">Updates as you type</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-esg-tint px-2.5 py-1 text-[11px] font-semibold text-forest">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-esg" />
          Live
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-line bg-canvas/60 p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
            <CalendarClock size={13} /> Total shelf life
          </p>
          <p className="num mt-2 text-2xl font-bold text-ink">
            {validRange ? shelfLife : '—'}
            {validRange && <span className="ml-1 text-sm font-medium text-muted">days</span>}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-canvas/60 p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
            <Wallet size={13} /> Total batch value
          </p>
          <p className="num mt-2 break-words text-2xl font-bold text-ink">
            {quantity > 0 && cost > 0 ? formatMoney(totalValue) : '—'}
          </p>
          {quantity > 0 && cost > 0 && (
            <p className="num mt-1 text-[11px] text-muted">
              {formatNumber(quantity)} × {formatMoney(cost)}
            </p>
          )}
        </div>
      </div>

      <div>
        <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
          <TrendingDown size={14} /> Stepped markdown schedule
        </h3>

        {!validRange ? (
          <div className="rounded-2xl border border-dashed border-line">
            <EmptyState
              compact
              icon={Package}
              title="Add dates to see the plan"
              description="Choose a manufacture and expiry date to preview how the price steps down to NGO rescue."
            />
          </div>
        ) : (
          <motion.div
            key={`${form.mfgDate}-${form.expDate}-${form.productId}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex h-3 gap-1 overflow-hidden rounded-full" aria-hidden="true">
              {schedule.map((s) => (
                <div
                  key={s.key}
                  className="h-full rounded-full transition-[flex-grow] duration-200"
                  style={{ flexGrow: s.days / totalScheduledDays, flexBasis: 0, minWidth: 10, backgroundColor: s.color }}
                />
              ))}
            </div>

            <ol className="mt-4 space-y-0">
              {schedule.map((s, index) => {
                const price = tierPrice(product, s.discount)
                return (
                  <li key={s.key} className="relative flex gap-3 pb-4 last:pb-0">
                    {index < schedule.length && (
                      <span className="absolute left-[7px] top-4 h-full w-px bg-line" aria-hidden="true" />
                    )}
                    <span
                      className="relative z-10 mt-1 h-[15px] w-[15px] shrink-0 rounded-full border-[3px] border-surface ring-1 ring-line"
                      style={{ backgroundColor: s.color }}
                    />
                    <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink">{s.name}</p>
                        <p className="num mt-0.5 text-[11px] text-muted">{rangeLabel(s)}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="num text-sm font-semibold text-ink">
                          {price === null ? (s.discount ? `${s.discount}% off` : 'Base price') : formatMoney(price)}
                        </p>
                        {s.discount > 0 && (
                          <span
                            className="num mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold"
                            style={{ backgroundColor: s.bg, color: s.color }}
                          >
                            -{s.discount}%
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}

              <li className="relative flex gap-3">
                <span className="relative z-10 mt-1 h-[15px] w-[15px] shrink-0 rounded-full border-[3px] border-surface bg-stone-400 ring-1 ring-line" />
                <div className="flex flex-1 items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">Expires</p>
                    <p className="num mt-0.5 text-[11px] text-muted">{formatShortDate(exp)}</p>
                  </div>
                  <p className="text-xs text-muted">Removed from sale</p>
                </div>
              </li>
            </ol>

            {!product && (
              <p className="mt-4 rounded-xl bg-stone-100 px-3 py-2 text-xs text-muted">
                Select a product to see exact prices for each step.
              </p>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}
