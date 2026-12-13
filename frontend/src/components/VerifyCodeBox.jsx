import { useState } from 'react'
import { CheckCircle2, AlertCircle } from 'lucide-react'

export default function VerifyCodeBox({ placeholder, buttonLabel, onSubmit }) {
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

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          className="input font-mono"
          placeholder={placeholder}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button type="submit" className="btn-primary whitespace-nowrap" disabled={loading}>
          {loading ? 'Checking...' : buttonLabel}
        </button>
      </div>
      {feedback && (
        <div
          className={`flex items-center gap-1.5 text-sm ${
            feedback.type === 'success' ? 'text-green-700' : 'text-red-600'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {feedback.message}
        </div>
      )}
    </form>
  )
}
