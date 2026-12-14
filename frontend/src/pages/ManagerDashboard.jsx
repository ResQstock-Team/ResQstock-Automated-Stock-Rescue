import { useEffect, useState } from 'react'
import { Zap, PackagePlus, RefreshCw } from 'lucide-react'
import {
  getBatches,
  getProducts,
  inwardBatch,
  runPricingEngine,
  fulfillReservation,
} from '../api/client'
import StatusBadge from '../components/StatusBadge'
import VerifyCodeBox from '../components/VerifyCodeBox'

const emptyForm = {
  productId: '',
  batchCode: '',
  quantity: '',
  costPrice: '',
  mfgDate: '',
  expDate: '',
}

function daysRemaining(expiryDate) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const expiry = new Date(expiryDate)
  const diffMs = expiry - today
  return Math.round(diffMs / (1000 * 60 * 60 * 24))
}

export default function ManagerDashboard({ view = 'inventory' }) {
  const showInward = view === 'inward'
  const [batches, setBatches] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [running, setRunning] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadData = async () => {
    setLoading(true)
    try {
      const [batchRes, productRes] = await Promise.all([getBatches(), getProducts()])
      setBatches(batchRes.data)
      setProducts(productRes.data)
      setError(null)
    } catch (err) {
      setError('Could not reach backend at /api/v1. Is Spring Boot running on :8080?')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleRunPricing = async () => {
    setRunning(true)
    try {
      const res = await runPricingEngine()
      setBatches(res.data)
    } finally {
      setRunning(false)
    }
  }

    const handleInward = async (e) => {
    e.preventDefault()
    try {
      await inwardBatch({
        productId: Number(form.productId),
        batchCode: form.batchCode,
        quantity: Number(form.quantity),
        costPrice: Number(form.costPrice),
        mfgDate: form.mfgDate,
        expDate: form.expDate,
      })
      setForm(emptyForm)
      setError(null)
      loadData()
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not inward the batch.')
    }
  }

  const handleFulfill = async (claimCode) => {
    const res = await fulfillReservation(claimCode)
    return `Reservation ${res.data.claimCode} marked FULFILLED.`
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Store Manager Dashboard</h1>
        <button onClick={handleRunPricing} disabled={running} className="btn-primary flex items-center gap-2">
          <Zap size={18} />
          {running ? 'Running Pricing Engine...' : 'Run Dynamic Pricing Engine Now'}
        </button>
      </div>

      {error && (
        <div className="card border-red-200 bg-red-50 text-red-700 text-sm">{error}</div>
      )}

            <div className={`grid gap-6 ${showInward ? 'max-w-xl' : 'md:grid-cols-2'}`}>
                <div className={`card ${showInward ? '' : 'hidden'}`}>
          <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-4">
            <PackagePlus size={18} />
            Inward New Batch
          </h2>
          <form onSubmit={handleInward} className="space-y-3">
            <select
              className="input"
              required
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
            >
              <option value="">Select Product SKU...</option>
              {products.map((p) => (
                <option key={p.productId} value={p.productId}>
                  {p.sku} — {p.name}
                </option>
              ))}
            </select>
            <input
              className="input"
              placeholder="Batch Code (e.g. MILK-TEST-01)"
              required
              value={form.batchCode}
              onChange={(e) => setForm({ ...form, batchCode: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                className="input"
                type="number"
                min="1"
                placeholder="Initial Quantity"
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
              <input
                className="input"
                type="number"
                step="0.01"
                min="0"
                placeholder="Cost Price"
                required
                value={form.costPrice}
                onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500">Manufacture Date</label>
                <input
                  className="input"
                  type="date"
                  required
                  value={form.mfgDate}
                  onChange={(e) => setForm({ ...form, mfgDate: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Expiry Date</label>
                <input
                  className="input"
                  type="date"
                  required
                  value={form.expDate}
                  onChange={(e) => setForm({ ...form, expDate: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn-primary w-full">
              Inward Batch
            </button>
          </form>
        </div>

                <div className={`card ${showInward ? 'hidden' : ''}`}>
          <h2 className="font-semibold text-gray-800 mb-4">Claim Verification</h2>
          <p className="text-sm text-gray-500 mb-3">
            Enter Customer Claim Code (e.g. CLM-1234) to confirm pickup.
          </p>
          <VerifyCodeBox
            placeholder="CLM-1234"
            buttonLabel="Confirm Pickup"
            onSubmit={handleFulfill}
          />
        </div>
      </div>

            <div className={`card overflow-x-auto ${showInward ? 'hidden' : ''}`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Inventory</h2>
          <button onClick={loadData} className="btn-secondary flex items-center gap-1.5 text-sm">
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
        {loading ? (
          <p className="text-gray-500 text-sm">Loading inventory...</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-200">
                <th className="py-2 pr-3">Batch Code</th>
                <th className="py-2 pr-3">Product</th>
                <th className="py-2 pr-3">Expiry</th>
                <th className="py-2 pr-3">Days Left</th>
                <th className="py-2 pr-3">Qty</th>
                <th className="py-2 pr-3">Discount</th>
                <th className="py-2 pr-3">Price</th>
                <th className="py-2 pr-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((b) => (
                <tr key={b.batchId} className="border-b border-gray-100">
                  <td className="py-2 pr-3 font-mono">{b.batchCode}</td>
                  <td className="py-2 pr-3">{b.product?.name}</td>
                  <td className="py-2 pr-3">{b.expiryDate}</td>
                  <td className="py-2 pr-3">{daysRemaining(b.expiryDate)}</td>
                  <td className="py-2 pr-3">{b.availableQuantity}</td>
                  <td className="py-2 pr-3">{Number(b.currentDiscountPct).toFixed(0)}%</td>
                  <td className="py-2 pr-3">${Number(b.currentPrice).toFixed(2)}</td>
                  <td className="py-2 pr-3">
                    <StatusBadge status={b.status} />
                  </td>
                </tr>
              ))}
              {batches.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-gray-400">
                    No batches yet. Inward one above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
