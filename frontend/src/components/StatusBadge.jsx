import { STATUS_META, statusLabel } from '../utils/batch'

const TONES = {
  safe: 'bg-safe-bg text-safe',
  warn: 'bg-warn-bg text-warn',
  danger: 'bg-danger-bg text-danger',
  expired: 'bg-danger-bg text-[#991B1B]',
  teal: 'bg-[#CCFBF1] text-[#0F766E]',
  neutral: 'bg-stone-100 text-muted',
}

const DOTS = {
  safe: 'bg-safe',
  warn: 'bg-warn',
  danger: 'bg-danger',
  expired: 'bg-[#991B1B]',
  teal: 'bg-[#0F766E]',
  neutral: 'bg-stone-400',
}

export default function StatusBadge({ status, label }) {
  const tone = STATUS_META[status]?.tone || 'neutral'
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${TONES[tone]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOTS[tone]}`} />
      {label || statusLabel(status)}
    </span>
  )
}
