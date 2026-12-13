import { Leaf, CircleDot } from 'lucide-react'
import Logo from './Logo'

const OPERATIONAL_PORTALS = ['Store Operations', 'Shopper Flash Deals', 'NGO Rescue Network']
const CORE_FEATURES = ['Stepped Markdown Curve', 'Zero-Waste Policy', 'Traceable OTP Handover']

export default function Footer() {
  return (
    <footer className="bg-[#0b2e23] text-emerald-50 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-10 grid sm:grid-cols-3 gap-8">
        <div>
          <div className="mb-3 inline-flex bg-white/95 rounded-lg px-3 py-1.5">
            <Logo />
          </div>
          <p className="text-sm text-emerald-200/80 leading-relaxed max-w-xs">
            Automated Perishable Lifecycle &amp; Surplus Redistribution Engine — Supporting
            UN SDG #12: Responsible Consumption &amp; Production.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-emerald-300 uppercase tracking-wide mb-3">
            Operational Portals
          </h3>
          <ul className="space-y-2 text-sm text-emerald-100/80">
            {OPERATIONAL_PORTALS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-emerald-300 uppercase tracking-wide mb-3">
            Core Features
          </h3>
          <ul className="space-y-2 text-sm text-emerald-100/80">
            {CORE_FEATURES.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-emerald-800/60">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-200/70">
          <div className="flex items-center gap-1.5">
            <Leaf size={14} />
            <span>© {new Date().getFullYear()} ResQStock. All rights reserved.</span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-900/60 border border-emerald-700 font-medium">
            <CircleDot size={12} className="text-green-400" />
            System Status: Online | Local Node Connected
          </span>
        </div>
      </div>
    </footer>
  )
}
