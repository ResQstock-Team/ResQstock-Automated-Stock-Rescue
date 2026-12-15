import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import LandingPage from './pages/LandingPage'
import AuthPage from './pages/AuthPage'
import ManagerDashboard from './pages/ManagerDashboard'
import ShopperPortal from './pages/ShopperPortal'
import NgoPortal from './pages/NgoPortal'
import AnalyticsPage from './pages/AnalyticsPage'
import StatusBadge from './components/StatusBadge'
import { getReservations, getDonations, cancelReservation } from './api/client'
import { Ticket, Truck, Clock } from 'lucide-react'

const DEFAULT_VIEW_BY_ROLE = {
  ROLE_STORE_MANAGER: 'inventory',
  ROLE_CUSTOMER: 'flash-deals',
  ROLE_NGO: 'available-surplus',
}

function loadStoredUser() {
  try {
    const raw = localStorage.getItem('currentUser')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

// --- Inline sub-views wired directly to existing API endpoints ---

function MyClaimTickets({ currentUser }) {
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [cancelling, setCancelling] = useState(null)

  const loadReservations = async () => {
    setLoading(true)
    try {
      const res = await getReservations()
      const mine = res.data.filter((r) => r.user?.userId === currentUser.userId)
      setReservations(mine)
      setError(null)
    } catch (err) {
      setError('Could not load your claim tickets. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReservations()
  }, [currentUser.userId])

  const handleCancel = async (reservationId) => {
    if (!window.confirm('Cancel this reservation? The item will be released for other shoppers.')) return
    setCancelling(reservationId)
    try {
      await cancelReservation(reservationId, currentUser.userId)
      await loadReservations()
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not cancel the reservation.')
    } finally {
      setCancelling(null)
    }
  }

  return (
    <div className="page-container py-6">
      <h1 className="text-2xl font-bold text-ink mb-1 flex items-center gap-2">
        <Ticket size={24} className="text-amberbrand" />
        My Claim Tickets
      </h1>
      <p className="text-muted mb-6">Reservations you&apos;ve made across flash deals.</p>

      {error && (
        <div className="card border-red-200 bg-red-50 text-red-700 text-sm mb-4">{error}</div>
      )}

      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : reservations.length === 0 ? (
        <div className="card text-center text-muted py-10">
          You haven&apos;t reserved anything yet. Check the Flash Deals Feed.
        </div>
      ) : (
        <div className="space-y-3">
          {reservations.map((r) => (
            <div key={r.reservationId} className="card flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-ink">{r.batch?.product?.name || 'Item'}</p>
                <p className="text-xs text-muted font-mono">{r.claimCode}</p>
                <p className="text-xs text-muted num">
                  Qty {r.quantity} · ₹{Number(r.totalAmount).toFixed(2)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={r.status} />
                {r.status === 'PENDING' && (
                  <button
                    onClick={() => handleCancel(r.reservationId)}
                    disabled={cancelling === r.reservationId}
                    className="btn-secondary text-sm"
                  >
                    {cancelling === r.reservationId ? 'Cancelling...' : 'Cancel'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ClaimedDispatches({ currentUser }) {
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await getDonations()
        const mine = res.data.filter((d) => d.ngoUser?.userId === currentUser.userId)
        setDonations(mine)
        setError(null)
      } catch (err) {
        setError('Could not load claimed dispatches. Is the backend running?')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [currentUser.userId])

  return (
    <div className="page-container py-6">
      <h1 className="text-2xl font-bold text-ink mb-1 flex items-center gap-2">
        <Truck size={24} className="text-anchor" />
        Claimed Dispatches
      </h1>
      <p className="text-muted mb-6">Surplus your organization has claimed for rescue.</p>

      {error && (
        <div className="card border-red-200 bg-red-50 text-red-700 text-sm mb-4">{error}</div>
      )}

      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : donations.length === 0 ? (
        <div className="card text-center text-muted py-10">
          No dispatches claimed yet. Check Available Surplus.
        </div>
      ) : (
        <div className="space-y-3">
          {donations.map((d) => (
            <div key={d.donationId} className="card flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-ink">{d.batch?.product?.name || 'Item'}</p>
                <p className="text-xs text-muted num">Qty {d.quantity}</p>
                {d.status === 'ALLOCATED' ? (
                  <p className="text-xs text-muted font-mono">OTP: {d.handoverOtp}</p>
                ) : (
                  <p className="text-xs text-muted flex items-center gap-1">
                    <Clock size={12} /> Collected{' '}
                    {d.collectedAt ? new Date(d.collectedAt).toLocaleString() : ''}
                  </p>
                )}
              </div>
              <StatusBadge status={d.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(loadStoredUser)
  // null = LandingPage | 'login' = AuthPage (Sign In) | 'register' = AuthPage (Create Account)
  const [authMode, setAuthMode] = useState(null)
  const [activeView, setActiveView] = useState(() => {
    const stored = loadStoredUser()
    return stored ? DEFAULT_VIEW_BY_ROLE[stored.role] || 'inventory' : 'inventory'
  })

  const handleLoginSuccess = (userData) => {
    setCurrentUser(userData)
    setAuthMode(null)
    setActiveView(DEFAULT_VIEW_BY_ROLE[userData.role] || 'inventory')
  }

  const handleSignOut = () => {
    localStorage.removeItem('currentUser')
    setCurrentUser(null)
    setAuthMode(null)
  }

  const handleNavigateHome = () => {
    if (currentUser) {
      setActiveView(DEFAULT_VIEW_BY_ROLE[currentUser.role] || 'inventory')
    }
  }

  if (!currentUser) {
    return !authMode ? (
      <LandingPage
        onLogin={() => setAuthMode('login')}
        onRegister={() => setAuthMode('register')}
      />
    ) : (
      <AuthPage
        initialMode={authMode}
        onLoginSuccess={handleLoginSuccess}
        onBack={() => setAuthMode(null)}
      />
    )
  }

  const renderMainContent = () => {
    switch (currentUser.role) {
      case 'ROLE_STORE_MANAGER':
        return activeView === 'analytics' ? (
          <AnalyticsPage onNavigate={setActiveView} />
        ) : (
          <ManagerDashboard view={activeView} onNavigate={setActiveView} />
        )
      case 'ROLE_CUSTOMER':
        return activeView === 'my-claims' ? (
          <MyClaimTickets currentUser={currentUser} />
        ) : (
          <ShopperPortal currentUser={currentUser} />
        )
      case 'ROLE_NGO':
        return activeView === 'claimed-dispatches' ? (
          <ClaimedDispatches currentUser={currentUser} />
        ) : (
          <NgoPortal currentUser={currentUser} />
        )
      default:
        return <ManagerDashboard onNavigate={setActiveView} />
    }
  }

return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <Navbar
        currentUser={currentUser}
        activeView={activeView}
        onNavigate={setActiveView}
        onNavigateHome={handleNavigateHome}
        onSignOut={handleSignOut}
      />
      <main className="flex-1 min-h-[calc(100vh-4rem)] pb-20">
        {renderMainContent()}
      </main>
      <Footer />
    </div>
  )
}