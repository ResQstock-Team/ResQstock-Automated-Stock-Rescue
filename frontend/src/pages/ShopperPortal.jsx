import { useEffect, useState } from 'react'
import { ShoppingCart, Clock } from 'lucide-react'
import { getShopperEligibleBatches, createReservation } from '../api/client'
import ClaimModal from '../components/ClaimModal'

// Seeded shopper demo user id (Shopper Sarah, ROLE_CUSTOMER).
const DEMO_SHOPPER_USER_ID = 2

function badgeForStatus(status, discountPct) {
  if (status === 'CRITICAL') {
    return { label: `${Number(discountPct).toFixed(0)}% OFF - Expiring Soon`, className: 'bg-orange-500' }
  }
  if (status === 'WARNING') {
    return { label: `${Number(discountPct).toFixed(0)}% OFF`, className: 'bg-yellow-500' }
  }
  return { label: `${Number(discountPct).toFixed(0)}% OFF`, className: 'bg-gray-500' }
}

export default function ShopperPortal() {
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [reserving, setReserving] = useState(null)
  const [activeReservation, setActiveReservation] = useState(null)
  const [error, setError] = useState(null)

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await getShopperEligibleBatches()
      setBatches(res.data)
      setError(null)
    } catch (err) {
      setError('Could not load deals. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleReserve = async (batch) => {
    setReserving(batch.batchId)
    try {
      const res = await createReservation({
        batchId: batch.batchId,
        userId: DEMO_SHOPPER_USER_ID,
        quantity: 1,
      })
      setActiveReservation(res.data)
      loadData()
    } catch (err) {
      alert(err?.response?.data?.message || 'Reservation failed (item may be out of stock).')
    } finally {
      setReserving(null)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Shopper Deals</h1>
      <p className="text-gray-500 mb-6">Rescue great food at a discount before it expires.</p>

      {error && <div className="card border-red-200 bg-red-50 text-red-700 text-sm mb-4">{error}</div>}

      {loading ? (
        <p className="text-gray-500">Loading deals...</p>
      ) : batches.length === 0 ? (
        <div className="card text-center text-gray-400 py-10">
          No discounted items right now — check back later, or run the pricing engine from the
          Store Manager dashboard.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {batches.map((b) => {
            const badge = badgeForStatus(b.status, b.currentDiscountPct)
            return (
              <div key={b.batchId} className="card flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{b.product?.name}</h3>
                    <p className="text-xs text-gray-500">{b.product?.category}</p>
                  </div>
                  <span className={`text-white text-xs font-bold px-2 py-1 rounded-full ${badge.className}`}>
                    {badge.label}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Clock size={14} />
                  Expires {b.expiryDate}
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-brand-700">
                    ${Number(b.currentPrice).toFixed(2)}
                  </span>
                  <span className="text-sm text-gray-400 line-through">
                    ${Number(b.product?.basePrice).toFixed(2)}
                  </span>
                </div>

                <p className="text-xs text-gray-500">{b.availableQuantity} units left</p>

                <button
                  onClick={() => handleReserve(b)}
                  disabled={reserving === b.batchId}
                  className="btn-primary flex items-center justify-center gap-2 mt-auto"
                >
                  <ShoppingCart size={16} />
                  {reserving === b.batchId ? 'Reserving...' : 'Reserve Item'}
                </button>
              </div>
            )
          })}
        </div>
      )}

      <ClaimModal reservation={activeReservation} onClose={() => setActiveReservation(null)} />
    </div>
  )
}
