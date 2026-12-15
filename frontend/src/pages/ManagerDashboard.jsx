import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Zap, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react'
import {
  getBatches,
  getProducts,
  inwardBatch,
  runPricingEngine,
  fulfillReservation,
} from '../api/client'
import PageHeader from '../components/PageHeader'
import ClaimVerificationCard from '../components/manager/ClaimVerificationCard'
import SnapshotMetrics from '../components/manager/SnapshotMetrics'
import InventoryTable from '../components/manager/InventoryTable'
import InwardForm from '../components/manager/InwardForm'
import PricingPreview from '../components/manager/PricingPreview'
import { countStaleBatches, plural } from '../utils/batch'

const emptyForm = {
  productId: '',
  batchCode: '',
  quantity: '',
  costPrice: '',
  mfgDate: '',
  expDate: '',
}

export default function ManagerDashboard({ view = 'inventory', onNavigate }) {
  const showInward = view === 'inward'
  const [batches, setBatches] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [running, setRunning] = useState(false)
  const [inwarding, setInwarding] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)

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

  useEffect(() => {
    if (!notice) return undefined
    const timer = setTimeout(() => setNotice(null), 5000)
    return () => clearTimeout(timer)
  }, [notice])

  const handleRunPricing = async () => {
    setRunning(true)
    try {
      const res = await runPricingEngine()
      setBatches(res.data)
      setError(null)
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not update prices. Please try again.')
    } finally {
      setRunning(false)
    }
  }

  const handleInward = async (e) => {
    e.preventDefault()
    setInwarding(true)
    try {
      await inwardBatch({
        productId: Number(form.productId),
        batchCode: form.batchCode,
        quantity: Number(form.quantity),
        costPrice: Number(form.costPrice),
        mfgDate: form.mfgDate,
        expDate: form.expDate,
      })
      setNotice(`Batch ${form.batchCode} was added to your inventory.`)
      setForm(emptyForm)
      setError(null)
      loadData()
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not inward the batch.')
    } finally {
      setInwarding(false)
    }
  }

  const handleFulfill = async (claimCode) => {
    const res = await fulfillReservation(claimCode)
    return `Pickup confirmed — ${res.data.claimCode} has been handed over.`
  }

  const staleCount = loading ? 0 : countStaleBatches(batches)

  return (
    <motion.div
      key={view}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="page-container space-y-6 py-8"
    >
      <PageHeader
        title={showInward ? 'Inward New Batch' : 'Store Manager Dashboard'}
        subtitle={
          showInward
            ? 'Receive stock and preview how its price will step down over time.'
            : 'Live inventory, pricing and customer pickups in one place.'
        }
        actions={
          <button type="button" onClick={handleRunPricing} disabled={running} className="btn-primary">
            <Zap size={16} />
            {running ? 'Updating prices…' : 'Run Pricing Engine'}
          </button>
        }
      />

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-2xl border border-danger/20 bg-danger-bg px-4 py-3 text-sm text-danger">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-forest/15 bg-esg-tint px-4 py-3 text-sm text-forest">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            {notice}
          </span>
          {onNavigate && (
            <button type="button" onClick={() => onNavigate('inventory')} className="font-semibold underline-offset-2 hover:underline">
              View inventory
            </button>
          )}
        </div>
      )}

      {showInward ? (
        <div className="grid items-start gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <InwardForm
              form={form}
              setForm={setForm}
              products={products}
              existingCodes={batches.map((b) => b.batchCode)}
              onSubmit={handleInward}
              onReset={() => setForm(emptyForm)}
              submitting={inwarding}
            />
          </div>
          <div className="lg:col-span-2">
            <PricingPreview form={form} products={products} />
          </div>
        </div>
      ) : (
        <>
          {staleCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warn/25 bg-warn-bg px-4 py-3 text-sm text-[#92400E]">
              <span className="flex items-center gap-2">
                <RefreshCw size={16} className="shrink-0" />
                {plural(staleCount, 'batch')} {staleCount === 1 ? 'has' : 'have'} an out-of-date price or status.
              </span>
              <button type="button" onClick={handleRunPricing} disabled={running} className="font-semibold underline-offset-2 hover:underline disabled:opacity-50">
                {running ? 'Updating…' : 'Update prices now'}
              </button>
            </div>
          )}

          <div className="grid items-stretch gap-6 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <ClaimVerificationCard onVerify={handleFulfill} />
            </div>
            <div className="lg:col-span-3">
              <SnapshotMetrics batches={batches} loading={loading} />
            </div>
          </div>

          <InventoryTable
            batches={batches}
            loading={loading}
            onRefresh={loadData}
            onGoInward={() => onNavigate && onNavigate('inward')}
          />
        </>
      )}
    </motion.div>
  )
}
