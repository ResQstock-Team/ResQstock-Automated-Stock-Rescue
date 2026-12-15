import { useEffect, useState } from 'react'
import {
  HeartHandshake,
  Clock,
  KeyRound,
  PackageCheck,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import {
  getDonationReadyBatches,
  claimSurplus,
  verifyHandover,
  getDonations,
} from '../api/client'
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
    const match = otps.find((d) => d.handoverOtp === code && d.status === 'ALLOCATED')
    if (!match) {
      throw new Error('No allocated donation matches that OTP.')
    }
    const res = await verifyHandover({ donationId: match.donationId, otp: code })
    setOtps((prev) => prev.map((d) => (d.donationId === res.data.donationId ? res.data : d)))
    return `Donation #${res.data.donationId} marked COLLECTED.`
  }

  // Live metrics derived from existing backend data
  const activeDispatches = otps.filter((d) => d.status === 'ALLOCATED')
  const collectedDispatches = otps.filter((d) => d.status === 'COLLECTED')
  const collectedUnits = collectedDispatches.reduce(
    (sum, d) => sum + (Number(d.quantity) || 0),
    0
  )
  const mealsRescued = collectedUnits * 2

  return (
    <div className="page-container py-6 space-y-6">
      {/* 1. Deep Slate Blue Anchor Header + Live KPI Strip */}
      <div className="card-anchor">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-ice">
              <Sparkles className="h-3.5 w-3.5 text-amberbrand" />
              {currentUser.organizationName || 'Verified NGO Rescue Partner'}
            </div>
            <h1 className="mt-2.5 text-2xl font-bold text-white flex items-center gap-2.5">
              <HeartHandshake size={24} className="text-amberbrand" />
              NGO Surplus Rescue Portal
            </h1>
            <p className="mt-1 text-sm text-ice/85">
              Claim near-expiry surplus food and confirm store handovers with 6-digit OTPs.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:min-w-[330px]">
            <div className="rounded-xl bg-white/10 px-3.5 py-2.5">
              <p className="num text-xl font-bold text-white">{batches.length}</p>
              <p className="text-[11px] font-medium text-ice/80">Ready Batches</p>
            </div>
            <div className="rounded-xl bg-white/10 px-3.5 py-2.5">
              <p className="num text-xl font-bold text-amberbrand-tint">
                {activeDispatches.length}
              </p>
              <p className="text-[11px] font-medium text-ice/80">Active OTPs</p>
            </div>
            <div className="rounded-xl bg-white/10 px-3.5 py-2.5">
              <p className="num text-xl font-bold text-white">{mealsRescued}</p>
              <p className="text-[11px] font-medium text-ice/80">Meals Rescued</p>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="card border-red-200 bg-red-50 text-red-700 text-sm">{error}</div>
      )}

      {/* 2. Primary Action Grid: Available Surplus + Handover Verification */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-ink flex items-center gap-2">
              <PackageCheck size={18} className="text-anchor" />
              Available Surplus
            </h2>
            <span className="rounded-full bg-ice-soft px-2.5 py-0.5 text-xs font-semibold text-anchor">
              &lt; 48h Rescue Window
            </span>
          </div>

          {loading ? (
            <p className="text-muted text-sm">Loading...</p>
          ) : batches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-canvas/50 px-4 py-8 text-center">
              <p className="text-sm font-medium text-ink">
                No surplus marked DONATION_READY right now.
              </p>
              <p className="mt-1 text-xs text-muted">
                When store managers run the pricing engine on critical stock, batches appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {batches.map((b) => (
                <div
                  key={b.batchId}
                  className="border border-anchor/20 bg-ice-soft/45 rounded-xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-ink">{b.product?.name}</p>
                    <p className="text-xs text-muted">{b.product?.category}</p>
                    <p className="text-xs text-muted num mt-0.5">
                      {b.availableQuantity} units available
                    </p>
                    <div className="inline-flex items-center gap-1 text-xs font-semibold text-amberbrand mt-1.5">
                      <Clock size={12} />
                      <span className="num">{hoursLeft(b.expiryDate)}h left</span>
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
          <h2 className="font-bold text-ink flex items-center gap-2 mb-1.5">
            <KeyRound size={18} className="text-amberbrand" />
            Handover Verification
          </h2>
          <p className="text-sm text-muted mb-4">
            Driver presents the 6-digit OTP at pickup to confirm handover.
          </p>
          <VerifyCodeBox placeholder="739201" buttonLabel="Verify OTP" onSubmit={handleVerify} />

          {otps.length > 0 && (
            <div className="mt-5 border-t border-line pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2.5">
                Recent Dispatch Codes
              </h3>
              <div className="space-y-2">
                {otps.slice(0, 4).map((d) => (
                  <div
                    key={d.donationId}
                    className="flex items-center justify-between text-sm bg-canvas/60 border border-line rounded-xl px-3.5 py-2.5"
                  >
                    <span className="num font-medium text-ink">
                      #{d.donationId} · Qty {d.quantity}
                    </span>
                    <span className="num font-bold text-anchor">
                      OTP: {d.handoverOtp}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        d.status === 'COLLECTED'
                          ? 'bg-safe-bg text-safe'
                          : 'bg-ice text-anchor'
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

      {/* 3. Operational Bottom Grid: Active Pickup Queue + Handover Protocol */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-ink">Active Pickup Queue</h3>
              <p className="text-xs text-muted">
                Claimed batches awaiting store counter OTP verification
              </p>
            </div>
            <span className="num rounded-full bg-ice px-3 py-1 text-xs font-semibold text-anchor">
              {activeDispatches.length} Pending
            </span>
          </div>

          {activeDispatches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-canvas/50 px-4 py-8 text-center">
              <p className="text-sm font-medium text-ink">No active pickups in queue</p>
              <p className="mt-1 text-xs text-muted">
                Claim any DONATION_READY batch above to generate a 6-digit store pickup OTP.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeDispatches.map((d) => (
                <div
                  key={d.donationId}
                  className="flex items-center justify-between rounded-xl border border-line bg-canvas/40 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {d.batch?.product?.name || `Batch #${d.batch?.batchId || d.donationId}`}
                    </p>
                    <p className="num text-xs text-muted">Qty: {d.quantity} units</p>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted">
                      Pickup OTP
                    </span>
                    <span className="num inline-block mt-0.5 rounded-lg bg-amberbrand-tint px-2.5 py-1 text-xs font-bold text-amberbrand">
                      {d.handoverOtp}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card bg-ice-soft/45 lg:col-span-5">
          <h3 className="text-base font-bold text-ink flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-anchor" />
            Store Handover Protocol
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            Zero-waste custody &amp; ESG audit steps
          </p>

          <div className="mt-4 space-y-3">
            <div className="flex items-start gap-3 rounded-xl bg-surface p-3 border border-line">
              <span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-anchor text-xs font-bold text-white">
                1
              </span>
              <div>
                <p className="text-xs font-semibold text-ink">Claim Within 48h Window</p>
                <p className="text-[11px] text-muted">
                  Reserve donation-ready batches before shelf expiry.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-surface p-3 border border-line">
              <span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amberbrand text-xs font-bold text-white">
                2
              </span>
              <div>
                <p className="text-xs font-semibold text-ink">Verify 6-Digit OTP at Pickup</p>
                <p className="text-[11px] text-muted">
                  Enter the driver&apos;s handover OTP above to confirm transfer.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-surface p-3 border border-line">
              <span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-anchor text-xs font-bold text-white">
                3
              </span>
              <div>
                <p className="text-xs font-semibold text-ink">Automatic ESG Impact Sync</p>
                <p className="text-[11px] text-muted">
                  Collected units credit UN SDG #12 food diversion metrics.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}