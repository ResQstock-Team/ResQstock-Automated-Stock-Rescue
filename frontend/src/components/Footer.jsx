import { Leaf, CircleDot } from 'lucide-react'
import Logo from './Logo'

const OPERATIONAL_PORTALS = ['Store Operations', 'Shopper Flash Deals', 'NGO Rescue Network']
const CORE_FEATURES = ['Stepped Markdown Curve', 'Zero-Waste Policy', 'Traceable OTP Handover']

function LinkColumn({ title, items }) {
  return (
    <div>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-forest">{title}</h3>
      <ul className="space-y-2 text-sm text-muted">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="page-container grid gap-8 py-10 sm:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Automated Perishable Lifecycle &amp; Surplus Redistribution Engine — Supporting UN SDG
            #12: Responsible Consumption &amp; Production.
          </p>
        </div>
        <LinkColumn title="Operational Portals" items={OPERATIONAL_PORTALS} />
        <LinkColumn title="Core Features" items={CORE_FEATURES} />
      </div>

      <div className="border-t border-line">
        <div className="page-container flex flex-wrap items-center justify-between gap-3 py-4 text-xs text-muted">
          <div className="flex items-center gap-1.5">
            <Leaf size={14} className="text-esg" />
            <span>© {new Date().getFullYear()} ResQStock. All rights reserved.</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-esg-tint px-3 py-1 font-medium text-forest">
            <CircleDot size={12} className="text-esg" />
            System Status: Online | Local Node Connected
          </span>
        </div>
      </div>
    </footer>
  )
}
