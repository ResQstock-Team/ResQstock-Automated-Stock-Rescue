import { useState } from 'react'
import { CheckCircle2, AlertCircle } from 'lucide-react'

/**
 * Single-input code verifier.
 *  - onSubmit(code) must return a success message (string) or throw.
 *  - normalize(value) optionally rewrites the input as the user types (e.g. uppercase).
 */
export default function VerifyCodeBox({ placeholder, buttonLabel, onSubmit, normalize, inputLabel }) {
  const [code, setCode] = useState('')
  const [feedback, setFeedback] = useState(null) // { type: 'success' | 'error', message }
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!code.trim()) return
    setLoading(true)
    setFeedback(null)
    try {
      const message = await onSubmit(code.trim())
      setFeedback({ type: 'success', message: message || 'Verified successfully.' })
      setCode('')
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Verification failed.'
      setFeedback({ type: 'error', message })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const value = e.target.value
    setCode(normalize ? normalize(value) : value)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div>
        {inputLabel && (
          <label htmlFor="verify-code-input" className="field-label">
            {inputLabel}
          </label>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="verify-code-input"
            className="input num tracking-wide"
            placeholder={placeholder}
            value={code}
            onChange={handleChange}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="btn-primary whitespace-nowrap" disabled={loading || !code.trim()}>
            {loading ? 'Checking...' : buttonLabel}
          </button>
        </div>
      </div>
      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2 rounded-xl px-3 py-2 text-sm ${
            feedback.type === 'success' ? 'bg-esg-tint text-forest' : 'bg-danger-bg text-danger'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}
    </form>
  )
}
