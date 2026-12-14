/**
 * ResQStock logo.
 *  - variant="horizontal" (default): emblem beside the wordmark. For header/footer.
 *  - variant="stacked": emblem above the wordmark. For the sign-in page.
 * `height` is the rendered height in px; width follows the image's own proportions.
 */
export default function Logo({ variant = 'horizontal', height, className = '' }) {
  const isStacked = variant === 'stacked'
  const src = isStacked ? '/logo-stacked.png' : '/logo-horizontal.png'
  const h = height ?? (isStacked ? 120 : 40)

  return (
    <img
      src={src}
      alt="ResQStock"
      className={`block w-auto max-w-full ${className}`}
      style={{ height: h }}
    />
  )
}