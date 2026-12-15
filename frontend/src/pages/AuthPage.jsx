import { useState, useEffect } from 'react'
import { login, register } from '../api/client'
import {
  AlertCircle,
  Mail,
  Lock,
  User as UserIcon,
  Building2,
  ShoppingBag,
  Store,
  HeartHandshake,
  Check,
  ArrowLeft,
} from 'lucide-react'
import Logo from '../components/Logo'

const ROLE_OPTIONS = [
  {
    value: 'ROLE_CUSTOMER',
    title: 'Shopper',
    subtitle: 'Claim flash deals',
    icon: ShoppingBag,
  },
  {
    value: 'ROLE_STORE_MANAGER',
    title: 'Store Manager',
    subtitle: 'Manage batches',
    icon: Store,
  },
  {
    value: 'ROLE_NGO',
    title: 'NGO Partner',
    subtitle: 'Rescue surplus',
    icon: HeartHandshake,
  },
]

const emptyForm = {
  fullName: '',
  email: '',
  password: '',
  role: 'ROLE_CUSTOMER',
  organizationName: '',
}

export default function AuthPage({ onLoginSuccess, initialMode = 'login', onBack }) {
  const [mode, setMode] = useState(initialMode === 'register' ? 'signup' : 'signin')
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setMode(initialMode === 'register' ? 'signup' : 'signin')
    setError(null)
  }, [initialMode])

  const isSignup = mode === 'signup'

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode)
    setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      let userData

      if (isSignup) {
        const payload = {
          fullName: form.fullName,
          email: form.email,
          password: form.password,
          role: form.role,
          organizationName: form.role === 'ROLE_NGO' ? form.organizationName : null,
        }
        const res = await register(payload)
        userData = res.data
      } else {
        const res = await login({
          email: form.email,
          password: form.password,
        })
        userData = res.data
      }

      localStorage.setItem('currentUser', JSON.stringify(userData))
      onLoginSuccess(userData)
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (isSignup ? 'Registration failed. Please check your details.' : 'Invalid email or password.')
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-canvas flex flex-col items-center justify-center px-4 py-8">
      {/* Floating Back Pill (replaces full-width top bar) */}
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="self-start sm:absolute sm:left-6 sm:top-6 mb-4 sm:mb-0 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-anchor shadow-sm transition-all hover:border-amberbrand hover:text-amberbrand"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </button>
      )}

      <div className="w-full max-w-[520px]">
        {/* Brand Emblem */}
        <div className="flex justify-center mb-4">
          <Logo variant="stacked" height={86} />
        </div>

        {/* Spacious Auth Card */}
        <div className="bg-surface rounded-2xl shadow-card border border-line p-7 sm:p-9">
          {/* Sign In / Create Account Switcher */}
          <div className="flex bg-canvas border border-line rounded-xl p-1 mb-6">
            <button
              type="button"
              onClick={() => handleModeSwitch('signin')}
              className={`flex-1 text-sm font-semibold py-2.5 rounded-lg transition-all ${
                !isSignup
                  ? 'bg-surface shadow-sm text-anchor'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('signup')}
              className={`flex-1 text-sm font-semibold py-2.5 rounded-lg transition-all ${
                isSignup
                  ? 'bg-surface shadow-sm text-amberbrand'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3.5 mb-5">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="field-label">Full Name</label>
                  <div className="relative">
                    <UserIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                    <input
                      className="input pl-10 py-2.5"
                      required
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Jane Doe"
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Email</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                    <input
                      className="input pl-10 py-2.5"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="field-label">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    className="input pl-10 py-2.5"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="field-label">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  className="input pl-10 py-2.5"
                  type="password"
                  required
                  minLength={isSignup ? 6 : undefined}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                />
              </div>
            </div>

            {isSignup && (
              <>
                {/* 3-Card Interactive Role Selector */}
                <div className="pt-1">
                  <label className="field-label">Select Your Role</label>
                  <div className="grid grid-cols-3 gap-3">
                    {ROLE_OPTIONS.map((opt) => {
                      const Icon = opt.icon
                      const selected = form.role === opt.value
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setForm({ ...form, role: opt.value })}
                          className={`relative flex flex-col items-center rounded-xl border p-3.5 text-center transition-all duration-150 ${
                            selected
                              ? 'border-amberbrand bg-amberbrand-tint/60 shadow-sm ring-1 ring-amberbrand/30'
                              : 'border-line bg-canvas/50 hover:border-anchor/40 hover:bg-ice-soft/50'
                          }`}
                        >
                          {selected && (
                            <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-amberbrand text-white">
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            </span>
                          )}
                          <div
                            className={`mb-2 flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                              selected
                                ? 'bg-amberbrand text-white'
                                : 'bg-surface text-anchor border border-line'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <span
                            className={`text-xs font-bold leading-tight ${
                              selected ? 'text-ink' : 'text-ink/85'
                            }`}
                          >
                            {opt.title}
                          </span>
                          <span className="mt-0.5 text-[11px] text-muted leading-tight">
                            {opt.subtitle}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {form.role === 'ROLE_NGO' && (
                  <div>
                    <label className="field-label">Organization Name</label>
                    <div className="relative">
                      <Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                      <input
                        className="input pl-10 py-2.5"
                        required
                        value={form.organizationName}
                        onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                        placeholder="City Food Bank"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-3">
              {loading ? 'Please wait...' : isSignup ? 'Create Account' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-muted mt-5">
          ResQStock — Automated Perishable Lifecycle &amp; Surplus Redistribution Engine
        </p>
      </div>
    </div>
  )
}