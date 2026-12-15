import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Timer, Zap, AlertTriangle } from 'lucide-react'
import { daysRemaining, formatNumber, plural } from '../../utils/batch'

const TONES = {
  warn: 'bg-warn-bg text-warn',
  esg: 'bg-esg-tint text-esg',
  danger: 'bg-danger-bg text-danger',
}

// Computed live from the inventory array — no extra API calls.
export function computeSnapshot(batches) {
  const snapshot = {
    expiring: { count: 0, units: 0 },
    deals: { count: 0, units: 0 },
    atRisk: { count: 0, units: 0 },
  }

  batches.forEach((b) => {
    const qty = Number(b.availableQuantity) || 0
    if (qty <= 0) return
    const days = daysRemaining(b.expiryDate)

    if (days <= 0) {
      snapshot.atRisk.count += 1
      snapshot.atRisk.units += qty
      return
    }
    if (days <= 2) {
      snapshot.expiring.count += 1
      snapshot.expiring.units += qty
    }
    if (b.status === 'WARNING' || b.status === 'CRITICAL') {
      snapshot.deals.count += 1
      snapshot.deals.units += qty
    }
  })

  return snapshot
}

export default function SnapshotMetrics({ batches, loading }) {
  const snapshot = useMemo(() => computeSnapshot(batches), [batches])

  const cards = [
    {
      key: 'expiring',
      label: 'Expiring < 48h',
      value: snapshot.expiring.count,
      sub: `${plural(snapshot.expiring.units, 'unit')} to move fast`,
      icon: Timer,
      tone: 'warn',
    },
    {
      key: 'deals',
      label: 'Active Flash Deals',
      value: snapshot.deals.count,
      sub: `${plural(snapshot.deals.units, 'unit')} live for shoppers`,
      icon: Zap,
      tone: 'esg',
    },
    {
      key: 'risk',
      label: 'At-Risk / Expired',
      value: snapshot.atRisk.count,
      sub: `${plural(snapshot.atRisk.units, 'unit')} past expiry`,
      icon: AlertTriangle,
      tone: 'danger',
    },
  ]

  return (
    <div className="grid h-full gap-4 sm:grid-cols-3">
      {cards.map(({ key, label, value, sub, icon: Icon, tone }, index) => (
        <motion.div
          key={key}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: index * 0.04, ease: 'easeOut' }}
          className="card flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
            <span className={`grid h-9 w-9 place-items-center rounded-[30%] ${TONES[tone]}`}>
              <Icon size={18} strokeWidth={1.75} />
            </span>
          </div>
          <div>
            {loading ? (
              <div className="skeleton h-9 w-14" />
            ) : (
              <p className="num text-4xl font-bold leading-none text-ink">{formatNumber(value)}</p>
            )}
            <p className="mt-2 text-xs text-muted">{loading ? 'Loading…' : sub}</p>
          </div>
        </motion.div>
      ))}
    </div>
  )
}
