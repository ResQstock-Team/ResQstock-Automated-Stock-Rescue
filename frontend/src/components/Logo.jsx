/**
 * Renders only the circular emblem + "ResQStock" wordmark from the full logo
 * lockup at /logo.png (which also contains a tagline below the wordmark).
 *
 * Technique: the outer wrapper is fixed at a short height with overflow
 * hidden, while the <img> itself renders at its natural (taller) height and
 * is pinned to the top via object-position, so only the top portion —
 * emblem + brand name — stays visible and the tagline line is clipped off.
 */
export default function Logo({ className = '', height = 48 }) {
  return (
    <div
      className={`flex items-center overflow-hidden ${className}`}
      style={{ height, maxHeight: height }}
    >
      <img
        src="/logo.png"
        alt="ResQStock"
        style={{
          height: height * 1.8,
          width: 'auto',
          maxWidth: 'none',
          objectFit: 'cover',
          objectPosition: 'top',
        }}
      />
    </div>
  )
}
