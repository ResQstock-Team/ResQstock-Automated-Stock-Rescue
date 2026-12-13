import { useEffect, useState } from 'react'
import { DollarSign, Recycle, Cloud } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { getAnalyticsSummary, getStatusDistribution } from '../api/client'

const STATUS_COLORS = {
  ACTIVE: '#22c55e',
  WARNING: '#eab308',
  CRITICAL: '#f97316',
  DONATION_READY: '#a855f7',
  EXPIRED: '#ef4444',
  DEPLETED: '#9ca3af',
}

function MetricCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`p-3 rounded-full ${accent}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  const [summary, setSummary] = useState(null)
  const [distribution, setDistribution] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [summaryRes, distRes] = await Promise.all([
          getAnalyticsSummary(),
          getStatusDistribution(),
        ])
        setSummary(summaryRes.data)
        setDistribution(distRes.data)
        setError(null)
      } catch (err) {
        setError('Could not load analytics. Is the backend running?')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const barData = distribution
    ? Object.entries(distribution).map(([status, count]) => ({ status, count }))
    : []

  const pieData = barData.filter((d) => d.count > 0)

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Analytics & ESG Dashboard</h1>

      {error && <div className="card border-red-200 bg-red-50 text-red-700 text-sm">{error}</div>}

      {loading ? (
        <p className="text-gray-500">Loading analytics...</p>
      ) : (
        <>
          <div className="grid sm:grid-cols-3 gap-4">
            <MetricCard
              icon={DollarSign}
              label="Revenue Recovered"
              value={`$${Number(summary?.revenueRecovered ?? 0).toFixed(2)}`}
              accent="bg-brand-600"
            />
            <MetricCard
              icon={Recycle}
              label="Food Waste Diverted"
              value={`${Number(summary?.totalWasteSavedKg ?? 0).toFixed(1)} kg`}
              accent="bg-blue-600"
            />
            <MetricCard
              icon={Cloud}
              label="CO₂e Emissions Averted"
              value={`${Number(summary?.co2AvertedKg ?? 0).toFixed(1)} kg CO₂e`}
              accent="bg-purple-600"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Inventory by Status</h2>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count">
                    {barData.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#8884d8'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Status Distribution</h2>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={pieData} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={90} label>
                    {pieData.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#8884d8'} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="card text-center">
              <p className="text-sm text-gray-500">Active Batches</p>
              <p className="text-xl font-bold text-green-600">{summary?.activeBatchesCount ?? 0}</p>
            </div>
            <div className="card text-center">
              <p className="text-sm text-gray-500">Critical Batches</p>
              <p className="text-xl font-bold text-orange-600">{summary?.criticalBatchesCount ?? 0}</p>
            </div>
            <div className="card text-center">
              <p className="text-sm text-gray-500">Donated Batches</p>
              <p className="text-xl font-bold text-purple-600">{summary?.donatedBatchesCount ?? 0}</p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
