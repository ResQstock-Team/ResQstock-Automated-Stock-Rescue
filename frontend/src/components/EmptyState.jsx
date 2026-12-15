import { motion } from 'framer-motion'

/**
 * Friendly empty state used across every portal.
 * <EmptyState icon={Boxes} title="..." description="..." actionLabel="..." onAction={fn} />
 */
export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  compact = false,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={`flex flex-col items-center text-center ${
        compact ? 'px-4 py-8' : 'px-6 py-14'
      } ${className}`}
    >
      {Icon && (
        <div
          className={`grid place-items-center rounded-[30%] bg-esg-tint text-forest ${
            compact ? 'h-12 w-12' : 'h-16 w-16'
          }`}
        >
          <Icon size={compact ? 22 : 28} strokeWidth={1.75} />
        </div>
      )}
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
      )}
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="btn-primary mt-5">
          {actionLabel}
        </button>
      )}
    </motion.div>
  )
}
