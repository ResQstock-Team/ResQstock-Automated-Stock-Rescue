import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, CalendarDays, Boxes, Tag } from 'lucide-react'
import StatusBadge from '../StatusBadge'
import FreshnessBar from './FreshnessBar'
import {
  daysRemaining,
  describeDaysLeft,
  formatDate,
  formatMoney,
  formatNumber,
  shelfLifeDays,
  URGENCY_STYLES,
} from '../../utils/batch'

const GUIDANCE = {
  ACTIVE: 'Selling at full price. Automatic discounts begin when 5 days of shelf life remain.',
  WARNING: 'A 20% shopper deal is live. The price drops further as expiry approaches.',
  CRITICAL: 'The deepest shopper discount (50%) is live. This batch moves to NGO rescue next.',
  DONATION_READY: 'Open for NGO rescue. Partner NGOs can claim this batch from their portal.',
  EXPIRED: 'Past its expiry date. Remove any remaining units from the shelf.',
  DEPLETED: 'Sold out — no stock remaining in this batch.',
}

function Fact({ label, children, mono = false }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</dt>
      <dd className={`mt-1 text-sm font-medium text-ink ${mono ? 'num' : ''}`}>{children}</dd>
    </div>
  )
}

function Section({ icon: Icon, title, children }) {
  return (
    <section className="rounded-2xl border border-line bg-canvas/60 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
        <Icon size={14} />
        {title}
      </h3>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4">{children}</dl>
    </section>
  )
}

export default function BatchDrawer({ batch, onClose }) {
  useEffect(() => {
    if (!batch) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [batch, onClose])

  return (
    <AnimatePresence>
      {batch && <DrawerBody key={batch.batchId} batch={batch} onClose={onClose} />}
    </AnimatePresence>
  )
}

function DrawerBody({ batch, onClose }) {
  const product = batch.product || {}
  const days = daysRemaining(batch.expiryDate)
  const shelfLife = shelfLifeDays(batch.manufactureDate, batch.expiryDate)
  const { label: daysLabel, urgency } = describeDaysLeft(days)
  const initial = Number(batch.initialQuantity) || 0
  const available = Number(batch.availableQuantity) || 0
  const moved = Math.max(0, initial - available)
  const discount = Number(batch.currentDiscountPct) || 0

  return (
    <>
      <motion.div
        className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label={`Batch ${batch.batchCode} details`}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-surface shadow-xl"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <p className="num text-xs font-medium text-muted">{batch.batchCode}</p>
            <h2 className="mt-0.5 truncate text-lg font-bold text-ink">{product.name || 'Batch'}</h2>
            <p className="mt-0.5 text-xs text-muted">
              {[product.sku, product.category].filter(Boolean).join(' · ')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-1.5 text-muted transition-colors duration-200 hover:bg-stone-100 hover:text-ink"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          <div className="rounded-2xl border border-line p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <StatusBadge status={batch.status} />
              <span
                className={`num rounded-full px-2.5 py-1 text-xs font-semibold ${URGENCY_STYLES[urgency].bg} ${URGENCY_STYLES[urgency].text}`}
              >
                {daysLabel}
              </span>
            </div>
            <FreshnessBar daysLeft={days} shelfLife={shelfLife} height={8} />
            <div className="num mt-2 flex justify-between text-[11px] text-muted">
              <span>{formatDate(batch.manufactureDate)}</span>
              <span>{formatDate(batch.expiryDate)}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {GUIDANCE[batch.status] || 'Status updates automatically as the expiry date approaches.'}
            </p>
          </div>

          <Section icon={CalendarDays} title="Shelf life">
            <Fact label="Manufactured" mono>{formatDate(batch.manufactureDate)}</Fact>
            <Fact label="Expires" mono>{formatDate(batch.expiryDate)}</Fact>
            <Fact label="Total shelf life" mono>{shelfLife} days</Fact>
            <Fact label="Remaining" mono>{days > 0 ? `${days} days` : 'None'}</Fact>
          </Section>

          <Section icon={Boxes} title="Stock">
            <Fact label="In stock" mono>{formatNumber(available)} units</Fact>
            <Fact label="Received" mono>{formatNumber(initial)} units</Fact>
            <Fact label="Moved so far" mono>{formatNumber(moved)} units</Fact>
            <Fact label="Cost price" mono>{formatMoney(batch.costPrice)}</Fact>
          </Section>

          <Section icon={Tag} title="Pricing">
            <Fact label="Base price" mono>{formatMoney(product.basePrice)}</Fact>
            <Fact label="Current price" mono>{formatMoney(batch.currentPrice)}</Fact>
            <Fact label="Discount" mono>{discount > 0 ? `${discount.toFixed(0)}% off` : 'None'}</Fact>
            <Fact label="Price floor" mono>{formatMoney(product.minPriceFloor)}</Fact>
          </Section>
        </div>
      </motion.aside>
    </>
  )
}
