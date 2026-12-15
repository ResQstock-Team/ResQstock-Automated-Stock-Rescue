// Shared helpers for dates, money, urgency tiers and status labels.
// Pricing thresholds mirror DynamicPricingService on the backend.

export const CURRENCY = '₹'

const MS_PER_DAY = 24 * 60 * 60 * 1000

const moneyFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const numberFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 })
const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const shortDateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

export const formatMoney = (value) => `${CURRENCY}${moneyFormatter.format(Number(value) || 0)}`
export const formatNumber = (value) => numberFormatter.format(Number(value) || 0)
export const plural = (count, noun) => `${formatNumber(count)} ${noun}${Number(count) === 1 ? '' : 's'}`

// --- Dates -------------------------------------------------------------

// Parses 'YYYY-MM-DD' as a *local* date so day counts don't drift with the timezone.
export function parseLocalDate(value) {
  if (!value) return null
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

export function startOfToday() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

export function daysBetween(from, to) {
  return Math.round((to - from) / MS_PER_DAY)
}

export function daysRemaining(expiryDate) {
  const expiry = parseLocalDate(expiryDate)
  return expiry ? daysBetween(startOfToday(), expiry) : 0
}

export function shelfLifeDays(mfgDate, expiryDate) {
  const mfg = parseLocalDate(mfgDate)
  const exp = parseLocalDate(expiryDate)
  return mfg && exp ? daysBetween(mfg, exp) : 0
}

export function formatDate(value) {
  const date = value instanceof Date ? value : parseLocalDate(value)
  return date ? dateFormatter.format(date) : '—'
}

export function formatShortDate(value) {
  const date = value instanceof Date ? value : parseLocalDate(value)
  return date ? shortDateFormatter.format(date) : '—'
}

export function toDateKey(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${d}`
}

// Backend instants carry microseconds ("...15:19:55.972635Z"); trim to ms for every browser.
export function parseInstant(value) {
  if (!value) return null
  const date = new Date(String(value).replace(/(\.\d{3})\d+/, '$1'))
  return Number.isNaN(date.getTime()) ? null : date
}

// --- Urgency (freshness) ----------------------------------------------

export function urgencyForDays(days) {
  if (days <= 2) return 'critical'
  if (days <= 7) return 'warning'
  return 'safe'
}

export const URGENCY_STYLES = {
  safe: { text: 'text-safe', bg: 'bg-safe-bg', bar: 'bg-safe' },
  warning: { text: 'text-warn', bg: 'bg-warn-bg', bar: 'bg-warn' },
  critical: { text: 'text-danger', bg: 'bg-danger-bg', bar: 'bg-danger' },
}

export function describeDaysLeft(days) {
  if (days < 0) {
    const overdue = Math.abs(days)
    return { label: overdue <= 7 ? `${overdue}d ago` : `${overdue}d overdue`, urgency: 'critical' }
  }
  if (days === 0) return { label: 'Expires today', urgency: 'critical' }
  return { label: `${days}d left`, urgency: urgencyForDays(days) }
}

export function freshnessFraction(daysLeft, shelfLife) {
  if (daysLeft <= 0 || shelfLife <= 0) return 0
  return Math.min(1, Math.max(0.04, daysLeft / shelfLife))
}

// --- Pricing tiers (mirror of DynamicPricingService) -------------------

export const PRICING_TIERS = [
  { key: 'ACTIVE', name: 'Full price', minDays: 6, maxDays: Infinity, discount: 0, color: '#15803D', bg: '#DCFCE7' },
  { key: 'WARNING', name: 'Shopper deal', minDays: 3, maxDays: 5, discount: 20, color: '#D97706', bg: '#FEF3C7' },
  { key: 'CRITICAL', name: 'Deep discount', minDays: 2, maxDays: 2, discount: 50, color: '#B45309', bg: '#FDE68A' },
  { key: 'DONATION_READY', name: 'NGO rescue window', minDays: 1, maxDays: 1, discount: 80, color: '#DC2626', bg: '#FEE2E2' },
]

export function tierPrice(product, discount) {
  if (!product) return null
  const base = Number(product.basePrice) || 0
  if (!discount) return base
  const floor = Number(product.minPriceFloor) || 0
  return Math.round(Math.max(base * (1 - discount / 100), floor) * 100) / 100
}

// The status the pricing engine would assign today.
export function expectedStatus(daysLeft, availableQuantity) {
  if (daysLeft <= 0) return 'EXPIRED'
  if (availableQuantity <= 0) return 'DEPLETED'
  const tier = PRICING_TIERS.find((t) => daysLeft >= t.minDays && daysLeft <= t.maxDays)
  return tier ? tier.key : 'ACTIVE'
}

// Batches whose stored status no longer matches today's date (engine only runs on demand).
export function countStaleBatches(batches) {
  return batches.filter((b) => {
    if (b.status === 'DEPLETED') return false
    return b.status !== expectedStatus(daysRemaining(b.expiryDate), b.availableQuantity)
  }).length
}

// --- Status labels / colors -------------------------------------------

export const STATUS_META = {
  ACTIVE: { label: 'Active', tone: 'safe', color: '#15803D' },
  WARNING: { label: 'Discounted', tone: 'warn', color: '#D97706' },
  CRITICAL: { label: 'Critical', tone: 'danger', color: '#DC2626' },
  DONATION_READY: { label: 'Donation Ready', tone: 'teal', color: '#0F766E' },
  EXPIRED: { label: 'Expired', tone: 'expired', color: '#991B1B' },
  DEPLETED: { label: 'Depleted', tone: 'neutral', color: '#A8A29E' },
  PENDING: { label: 'Pending Pickup', tone: 'warn', color: '#D97706' },
  FULFILLED: { label: 'Picked Up', tone: 'safe', color: '#15803D' },
  CANCELLED: { label: 'Cancelled', tone: 'neutral', color: '#A8A29E' },
  ALLOCATED: { label: 'Awaiting Handover', tone: 'teal', color: '#0F766E' },
  COLLECTED: { label: 'Handed Over', tone: 'safe', color: '#15803D' },
}

export const STATUS_ORDER = ['ACTIVE', 'WARNING', 'CRITICAL', 'DONATION_READY', 'EXPIRED', 'DEPLETED']

export function statusLabel(status) {
  if (STATUS_META[status]) return STATUS_META[status].label
  return String(status || '')
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

// --- Batch codes -------------------------------------------------------

// e.g. DAIRY-001-261215 (SKU + YYMMDD). Appends -2, -3... if the code is already taken.
export function generateBatchCode(sku, dateValue, existingCodes = []) {
  const date = parseLocalDate(dateValue) || new Date()
  const yy = String(date.getFullYear()).slice(-2)
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  const base = `${sku}-${yy}${mm}${dd}`
  const taken = new Set(existingCodes.map((c) => String(c).toUpperCase()))
  if (!taken.has(base.toUpperCase())) return base
  let n = 2
  while (taken.has(`${base}-${n}`.toUpperCase())) n += 1
  return `${base}-${n}`
}
