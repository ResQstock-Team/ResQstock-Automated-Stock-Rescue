import { URGENCY_STYLES, freshnessFraction, urgencyForDays } from '../../utils/batch'

// Slim progress bar: width = remaining shelf life, color = urgency tier (green → amber → red).
export default function FreshnessBar({ daysLeft, shelfLife, height = 4 }) {
  const urgency = urgencyForDays(daysLeft)
  const percent = Math.round(freshnessFraction(daysLeft, shelfLife) * 100)

  return (
    <div
      className="w-full overflow-hidden rounded-full bg-stone-200/70"
      style={{ height }}
      role="progressbar"
      aria-label="Remaining shelf life"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-200 ease-out ${URGENCY_STYLES[urgency].bar}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
