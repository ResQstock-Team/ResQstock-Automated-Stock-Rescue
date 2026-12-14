import { useEffect, useState } from 'react'
import { HeartHandshake, Clock, KeyRound } from 'lucide-react'
import { getDonationReadyBatches, claimSurplus, verifyHandover, getDonations } from '../api/client'
import VerifyCodeBox from '../components/VerifyCodeBox'


function hoursLeft(expiryDate) {
  const now = new Date()
  const expiry = new Date(expiryDate)
  const diffMs = expiry - now
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60)))
}

export default function NgoPortal({ currentUser }) {
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [claiming, setClaiming] = useState(null)
  const [otps, setOtps] = useState([]) // this NGO's dispatches, loaded from the backend
  const [error, setError] = useState(null)

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await getDonationReadyBatches()
      setBatches(res.data)
      setError(null)
    } catch (err) {
      setError('Could not load surplus listings. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  const loadDispatches = async () => {
    try {
      const res = await getDonations()
      const mine = res.data
        .filter((d) => d.ngoUser?.userId === currentUser.userId)
        .sort((a, b) => b.donationId - a.donationId)
      setOtps(mine)
    } catch (err) {
      // keep whatever is already on screen
    }
  }

  useEffect(() => {
    loadData()
    loadDispatches()
  }, [])

  const handleClaim = async (batch) => {
    setClaiming(batch.batchId)
    try {
      await claimSurplus({
        batchId: batch.batchId,
        ngoUserId: currentUser.userId,
        quantity: batch.availableQuantity,
      })
      await loadDispatches()
      loadData()
    } catch (err) {
      alert(err?.response?.data?.message || 'Claim failed (surplus may already be allocated).')
    } finally {
      setClaiming(null)
    }
  }

  const handleVerify = async (code) => {
    // code format expected: "<donationId>:<otp>" is unwieldy for a single box,
    // so instead we look up the most recent matching OTP among locally claimed dispatches.
    const match = otps.find((d) => d.handoverOtp === code && d.status === 'ALLOCATED')
    if (!match) {
      throw new Error('No allocated donation matches that OTP.')
    }
    const res = await verifyHandover({ donationId: match.donationId, otp: code })
    setOtps((prev) => prev.map((d) => (d.donationId === res.data.donationId ? res.data : d)))
    return `Donation #${res.data.donationId} marked COLLECTED.`
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-1">
          <HeartHandshake size={24} className="text-purple-600" />
          NGO Surplus Rescue Portal
        </h1>
        <p className="text-gray-500">Claim near-expiry surplus food for redistribution.</p>
      </div>

      {error && <div className="card border-red-200 bg-red-50 text-red-700 text-sm">{error}</div>}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Available Surplus</h2>
          {loading ? (
            <p className="text-gray-500 text-sm">Loading...</p>
          ) : batches.length === 0 ? (
            <p className="text-gray-400 text-sm py-6 text-center">
              No surplus marked DONATION_READY right now.
            </p>
          ) : (
            <div className="space-y-3">
              {batches.map((b) => (
                <div
                  key={b.batchId}
                  className="border border-purple-200 bg-purple-50 rounded-lg p-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-medium text-gray-900">{b.product?.name}</p>
                    <p className="text-xs text-gray-500">{b.product?.category}</p>
                    <p className="text-xs text-gray-500">{b.availableQuantity} units available</p>
                    <div className="flex items-center gap-1 text-xs text-purple-700 mt-1">
                      <Clock size={12} />
                      {hoursLeft(b.expiryDate)}h left
                    </div>
                  </div>
                  <button
                    onClick={() => handleClaim(b)}
                    disabled={claiming === b.batchId}
                    className="btn-primary text-sm whitespace-nowrap"
                  >
                    {claiming === b.batchId ? 'Claiming...' : 'Claim Surplus Food'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-2">
            <KeyRound size={18} />
            Handover Verification
          </h2>
          <p className="text-sm text-gray-500 mb-3">
            Driver presents the 6-digit OTP at pickup to confirm handover.
          </p>
          <VerifyCodeBox placeholder="739201" buttonLabel="Verify OTP" onSubmit={handleVerify} />

          {otps.length > 0 && (
            <div className="mt-5">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Your Claimed Dispatches</h3>
              <div className="space-y-2">
                {otps.map((d) => (
                  <div
                    key={d.donationId}
                    className="flex items-center justify-between text-sm bg-gray-50 rounded-lg px-3 py-2"
                  >
                    <span>
                      #{d.donationId} — Qty {d.quantity}
                    </span>
                    <span className="font-mono font-bold text-brand-700">
                      OTP: {d.handoverOtp}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        d.status === 'COLLECTED' ? 'text-green-600' : 'text-blue-600'
                      }`}
                    >
                      {d.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
