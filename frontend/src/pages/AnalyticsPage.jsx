import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { IndianRupee, Recycle, Cloud, BarChart3, RefreshCw, AlertCircle, Boxes, Activity } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getAnalyticsSummary, getStatusDistribution, getReservations, getDonations } from '../api/client'
import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'
import {
  STATUS_META,
  STATUS_ORDER,
  addDays,
  formatDate,
  formatMoney,
  formatNumber,
  parseInstant,
  startOfToday,
  statusLabel,
  toDateKey,
} from '../utils/batch'

// Same factor AnalyticsService uses to turn units into kilograms.
const KG_PER_UNIT = 0.5
// Approximate conversion factors for the "real-world equivalent" sub-labels.
const KG_PER_MEAL = 0.54 // ≈ 1.2 lb of food per meal
const KG_CO2E_PER_KM = 0.17 // average passenger car

const WEEKDAY = new Intl.DateTimeFormat('en-GB', { weekday: 'short' })

// Builds the last 7 days from data the API already exposes:
// picked-up reservations (by reservation date) and collected NGO handovers (by collection date).
function buildSevenDaySeries(reservations, donations) {
  const today = startOfToday()
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const buckets = new Map(
    days.map((date) => [
      toDateKey(date),
      { label: WEEKDAY.format(date), fullLabel: formatDate(date), units: 0, revenue: 0 },
    ]),
  )

  reservations
    .filter((r) => r.status === 'FULFILLED')
    .forEach((r) => {
      const when = parseInstant(r.createdAt)
      const bucket = when && buckets.get(toDateKey(when))
      if (!bucket) return
      bucket.units += Number(r.quantity) || 0
      bucket.revenue += Number(r.totalAmount) || 0
    })

  donations
    .filter((d) => d.status === 'COLLECTED')
    .forEach((d) => {
      const when = parseInstant(d.collectedAt || d.createdAt)
      const bucket = when && buckets.get(toDateKey(when))
      if (!bucket) return
      bucket.units += Number(d.quantity) || 0
    })

  return [...buckets.values()].map((b) => ({
    label: b.label,
    fullLabel: b.fullLabel,
    waste: Math.round(b.units * KG_PER_UNIT * 100) / 100,
    revenue: Math.round(b.revenue * 100) / 100,
  }))
}

function ImpactCard({ icon: Icon, label, value, sub, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.04, ease: 'easeOut' }}
      className="card flex items-start gap-4"
    >
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[30%] bg-esg-tint text-forest">
        <Icon size={22} strokeWidth={1.75} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
        <p className="num mt-1 break-words text-2xl font-bold text-ink">{value}</p>
        <p className="mt-1 text-xs text-esg">{sub}</p>
      </div>
    </motion.div>
  )
}

function ActivityTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 text-xs shadow-md">
      <p className="mb-1 font-semibold text-ink">{row.fullLabel}</p>
      <p className="flex items-center gap-2 text-muted">
        <span className="h-2 w-2 rounded-full bg-esg" />
        Food waste diverted:
        <span className="num font-medium text-ink">{formatNumber(row.waste)} kg</span>
      </p>
      <p className="mt-0.5 flex items-center gap-2 text-muted">
        <span className="h-2 w-2 rounded-full bg-forest" />
        Revenue recovered:
        <span className="num font-medium text-ink">{formatMoney(row.revenue)}</span>
      </p>
    </div>
  )
}

function SeriesToggle({ color, label, on, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-200 ${
        on ? 'bg-stone-100 text-ink' : 'bg-transparent text-muted line-through'
      }`}
    >
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color, opacity: on ? 1 : 0.35 }} />
      {label}
    </button>
  )
}

export default function AnalyticsPage({ onNavigate }) {
  const [summary, setSummary] = useState(null)
  const [distribution, setDistribution] = useState(null)
  const [activity, setActivity] = useState({ reservations: [], donations: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [show, setShow] = useState({ waste: true, revenue: true })

  const load = async () => {
    setLoading(true)
    try {
      const [summaryRes, distRes] = await Promise.all([getAnalyticsSummary(), getStatusDistribution()])
      setSummary(summaryRes.data)
      setDistribution(distRes.data)
      setError(null)
    } catch (err) {
      setError('Could not load analytics. Is the backend running?')
    } finally {
      setLoading(false)
    }

    // The 7-day trend is a bonus view: if it fails, the rest of the page still works.
    const [reservationsRes, donationsRes] = await Promise.allSettled([getReservations(), getDonations()])
    setActivity({
      reservations: reservationsRes.status === 'fulfilled' ? reservationsRes.value.data : [],
      donations: donationsRes.status === 'fulfilled' ? donationsRes.value.data : [],
    })
  }

  useEffect(() => {
    load()
  }, [])

  const series = useMemo(
    () => buildSevenDaySeries(activity.reservations, activity.donations),
    [activity],
  )
  const weekWaste = series.reduce((sum, d) => sum + d.waste, 0)
  const weekRevenue = series.reduce((sum, d) => sum + d.revenue, 0)
  const hasActivity = weekWaste > 0 || weekRevenue > 0

  const pickedUpOrders = activity.reservations.filter((r) => r.status === 'FULFILLED').length

  const donutData = STATUS_ORDER.map((status) => ({
    status,
    label: statusLabel(status),
    color: STATUS_META[status].color,
    count: Number(distribution?.[status]) || 0,
  }))
  const totalBatches = donutData.reduce((sum, d) => sum + d.count, 0)

  const wasteKg = Number(summary?.totalWasteSavedKg ?? 0)
  const co2Kg = Number(summary?.co2AvertedKg ?? 0)
  const meals = Math.round(wasteKg / KG_PER_MEAL)
  const km = Math.round(co2Kg / KG_CO2E_PER_KM)

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="page-container space-y-6 py-8"
    >
      <PageHeader
        icon={BarChart3}
        title="Analytics & ESG Dashboard"
        subtitle="The real-world impact of every batch you rescue."
        actions={
          <button type="button" onClick={load} disabled={loading} className="btn-secondary">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        }
      />

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-2xl border border-danger/20 bg-danger-bg px-4 py-3 text-sm text-danger">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-6" aria-busy="true">
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-28" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="skeleton h-80 lg:col-span-3" />
            <div className="skeleton h-80 lg:col-span-2" />
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <ImpactCard
              index={0}
              icon={IndianRupee}
              label="Revenue Recovered"
              value={formatMoney(summary?.revenueRecovered ?? 0)}
              sub={
                pickedUpOrders > 0
                  ? `From ${formatNumber(pickedUpOrders)} picked-up ${pickedUpOrders === 1 ? 'order' : 'orders'}`
                  : 'From rescued, discounted stock'
              }
            />
            <ImpactCard
              index={1}
              icon={Recycle}
              label="Food Waste Diverted"
              value={`${formatNumber(wasteKg)} kg`}
              sub={`≈ ${formatNumber(meals)} ${meals === 1 ? 'meal' : 'meals'} rescued`}
            />
            <ImpactCard
              index={2}
              icon={Cloud}
              label="CO₂e Emissions Averted"
              value={`${formatNumber(co2Kg)} kg`}
              sub={`≈ ${formatNumber(km)} km driving averted`}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <div className="card lg:col-span-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-ink">Last 7 days</h2>
                  <p className="mt-0.5 text-xs text-muted">Food waste diverted and revenue recovered</p>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <SeriesToggle
                    color="#059669"
                    label="Waste diverted"
                    on={show.waste}
                    onClick={() => setShow((s) => ({ ...s, waste: !s.waste }))}
                  />
                  <SeriesToggle
                    color="#14532D"
                    label="Revenue"
                    on={show.revenue}
                    onClick={() => setShow((s) => ({ ...s, revenue: !s.revenue }))}
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
                <div>
                  <p className="num text-xl font-bold text-ink">{formatNumber(weekWaste)} kg</p>
                  <p className="text-[11px] text-muted">diverted this week</p>
                </div>
                <div>
                  <p className="num text-xl font-bold text-ink">{formatMoney(weekRevenue)}</p>
                  <p className="text-[11px] text-muted">recovered this week</p>
                </div>
              </div>

              {hasActivity ? (
                <div className="mt-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={series} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="fillWaste" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#059669" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="#059669" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#14532D" stopOpacity={0.18} />
                          <stop offset="100%" stopColor="#14532D" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="#EFEDE8" />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11, fill: '#78716C' }}
                        dy={6}
                      />
                      <YAxis
                        yAxisId="kg"
                        hide={!show.waste}
                        width={36}
                        allowDecimals={false}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11, fill: '#78716C' }}
                      />
                      <YAxis
                        yAxisId="inr"
                        orientation="right"
                        hide={!show.revenue}
                        width={48}
                        allowDecimals={false}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11, fill: '#78716C' }}
                        tickFormatter={(v) => `₹${v}`}
                      />
                      <Tooltip content={<ActivityTooltip />} cursor={{ stroke: '#D6D3D1', strokeWidth: 1 }} />
                      {show.waste && (
                        <Area
                          yAxisId="kg"
                          type="monotone"
                          dataKey="waste"
                          name="Food waste diverted"
                          stroke="#059669"
                          strokeWidth={2.5}
                          fill="url(#fillWaste)"
                          dot={false}
                          activeDot={{ r: 4, strokeWidth: 0 }}
                        />
                      )}
                      {show.revenue && (
                        <Area
                          yAxisId="inr"
                          type="monotone"
                          dataKey="revenue"
                          name="Revenue recovered"
                          stroke="#14532D"
                          strokeWidth={2}
                          fill="url(#fillRevenue)"
                          dot={false}
                          activeDot={{ r: 4, strokeWidth: 0 }}
                        />
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState
                  compact
                  icon={Activity}
                  title="No rescues in the last 7 days"
                  description="Confirmed pickups and NGO handovers will appear here as they happen."
                />
              )}
              <p className="mt-2 text-[11px] text-muted">
                Pickups are counted on the day they were reserved; handovers on the day they were collected.
              </p>
            </div>

            <div className="card lg:col-span-2">
              <h2 className="text-base font-semibold text-ink">Inventory health</h2>
              <p className="mt-0.5 text-xs text-muted">Where every batch stands today</p>

              {totalBatches === 0 ? (
                <EmptyState
                  compact
                  icon={Boxes}
                  title="No batches yet"
                  description="Add a batch and its lifecycle will be tracked here."
                  actionLabel={onNavigate ? 'Inward a Batch' : undefined}
                  onAction={onNavigate ? () => onNavigate('inward') : undefined}
                />
              ) : (
                <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row lg:flex-col xl:flex-row">
                  <div className="relative h-44 w-44 shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={donutData.filter((d) => d.count > 0)}
                          dataKey="count"
                          nameKey="label"
                          innerRadius="68%"
                          outerRadius="100%"
                          paddingAngle={3}
                          cornerRadius={6}
                          stroke="none"
                          startAngle={90}
                          endAngle={-270}
                        >
                          {donutData
                            .filter((d) => d.count > 0)
                            .map((d) => (
                              <Cell key={d.status} fill={d.color} />
                            ))}
                        </Pie>
                        <Tooltip
                          formatter={(value, name) => [`${value} batches`, name]}
                          contentStyle={{ borderRadius: 12, border: '1px solid #E7E5E0', fontSize: 12 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 grid place-items-center">
                      <div className="text-center">
                        <p className="num text-3xl font-bold leading-none text-ink">{totalBatches}</p>
                        <p className="mt-1 text-[11px] text-muted">{totalBatches === 1 ? 'batch' : 'batches'}</p>
                      </div>
                    </div>
                  </div>

                  <ul className="w-full space-y-2.5">
                    {donutData.map((d) => (
                      <li key={d.status} className={`flex items-center justify-between gap-3 text-sm ${d.count === 0 ? 'opacity-45' : ''}`}>
                        <span className="flex items-center gap-2 text-ink">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                          {d.label}
                        </span>
                        <span className="num text-[13px] text-muted">
                          <span className="font-semibold text-ink">{d.count}</span>
                          {' · '}
                          {Math.round((d.count / totalBatches) * 100)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="card grid divide-y divide-line !p-0 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              { label: 'Active Batches', value: summary?.activeBatchesCount ?? 0, color: 'text-safe', hint: 'Selling at full price' },
              { label: 'Critical Batches', value: summary?.criticalBatchesCount ?? 0, color: 'text-danger', hint: 'Under 48 hours left' },
              { label: 'Donated Batches', value: summary?.donatedBatchesCount ?? 0, color: 'text-[#0F766E]', hint: 'Open for NGO rescue' },
            ].map((stat) => (
              <div key={stat.label} className="px-6 py-5 text-center">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">{stat.label}</p>
                <p className={`num mt-1.5 text-3xl font-bold ${stat.color}`}>{formatNumber(stat.value)}</p>
                <p className="mt-1 text-xs text-muted">{stat.hint}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </motion.div>
  )
}
