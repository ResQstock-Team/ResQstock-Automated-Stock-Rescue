import { useState } from 'react'
import axios from 'axios'
import { AlertCircle, Mail, Lock, User as UserIcon, Building2 } from 'lucide-react'
import Logo from '../components/Logo'

const AUTH_LOGIN_URL = 'http://localhost:8080/api/v1/auth/login'
const AUTH_REGISTER_URL = 'http://localhost:8080/api/v1/auth/register'

const ROLE_OPTIONS = [
  { value: 'ROLE_CUSTOMER', label: 'Customer / Shopper' },
  { value: 'ROLE_STORE_MANAGER', label: 'Store Manager' },
  { value: 'ROLE_NGO', label: 'NGO / Food Bank' },
]

const emptyForm = {
  fullName: '',
  email: '',
  password: '',
  role: 'ROLE_CUSTOMER',
  organizationName: '',
}

export default function AuthPage({ onLoginSuccess }) {
  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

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
        const res = await axios.post(AUTH_REGISTER_URL, payload)
        userData = res.data
      } else {
        const res = await axios.post(AUTH_LOGIN_URL, {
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
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-emerald-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-6">
          <Logo height={56} />
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-8">
          <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
            <button
              type="button"
              onClick={() => handleModeSwitch('signin')}
              className={`flex-1 text-sm font-semibold py-2 rounded-md transition-colors ${
                !isSignup ? 'bg-white shadow-sm text-brand-700' : 'text-gray-500'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('signup')}
              className={`flex-1 text-sm font-semibold py-2 rounded-md transition-colors ${
                isSignup ? 'bg-white shadow-sm text-brand-700' : 'text-gray-500'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3 mb-4">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Full Name</label>
                <div className="relative">
                  <UserIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    className="input pl-9"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Jane Doe"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  className="input pl-9"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  className="input pl-9"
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
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Account Role</label>
                  <select
                    className="input"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    {ROLE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {form.role === 'ROLE_NGO' && (
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Organization Name
                    </label>
                    <div className="relative">
                      <Building2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        className="input pl-9"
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

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Please wait...' : isSignup ? 'Create Account' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          ResQStock — Automated Perishable Lifecycle &amp; Surplus Redistribution Engine
        </p>
      </div>
    </div>
  )
}
