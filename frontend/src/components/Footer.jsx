import { Leaf, CircleDot } from 'lucide-react'
import Logo from './Logo'

const OPERATIONAL_PORTALS = ['Store Operations', 'Shopper Flash Deals', 'NGO Rescue Network']
const CORE_FEATURES = ['Stepped Markdown Curve', 'Zero-Waste Policy', 'Traceable OTP Handover']

function LinkColumn({ title, items }) {
  return (
    <div>
      <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-anchor">
        {title}
      </h3>
      <ul className="space-y-2.5 text-sm text-muted">
        {items.map((item) => (
          <li key={item} className="transition-colors hover:text-ink">
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="page-container grid gap-10 py-14 sm:grid-cols-3">
        <div>
          <Logo height={36} />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
            Automated Perishable Lifecycle &amp; Surplus Redistribution Engine — Supporting UN SDG
            #12: Responsible Consumption &amp; Production.
          </p>
        </div>
        <LinkColumn title="Operational Portals" items={OPERATIONAL_PORTALS} />
        <LinkColumn title="Core Features" items={CORE_FEATURES} />
      </div>

      <div className="border-t border-line bg-canvas/35">
        <div className="page-container flex flex-wrap items-center justify-between gap-4 py-6 text-xs text-muted">
          <div className="flex items-center gap-2">
            <Leaf size={14} className="text-amberbrand" />
            <span>© {new Date().getFullYear()} ResQStock. All rights reserved.</span>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-anchor/20 bg-ice px-3.5 py-1.5 font-semibold text-anchor">
            <CircleDot size={12} className="text-safe" />
            System Status: Online | Local Node Connected
          </span>
        </div>
      </div>
    </footer>
  )
}