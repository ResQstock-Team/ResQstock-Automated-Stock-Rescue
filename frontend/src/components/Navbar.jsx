import { motion } from 'framer-motion'
import {
  Store,
  ShoppingBag,
  HeartHandshake,
  LayoutGrid,
  PackagePlus,
  BarChart3,
  Zap,
  Ticket,
  Truck,
  LogOut,
} from 'lucide-react'
import Logo from './Logo'

const ROLE_LABELS = {
  ROLE_STORE_MANAGER: 'STORE MANAGER',
  ROLE_CUSTOMER: 'CUSTOMER',
  ROLE_NGO: 'NGO RESCUE',
}

const ROLE_ICONS = {
  ROLE_STORE_MANAGER: Store,
  ROLE_CUSTOMER: ShoppingBag,
  ROLE_NGO: HeartHandshake,
}

const NAV_LINKS_BY_ROLE = {
  ROLE_STORE_MANAGER: [
    { key: 'inventory', label: 'Inventory Grids', icon: LayoutGrid },
    { key: 'inward', label: 'Inward Batch', icon: PackagePlus },
    { key: 'analytics', label: 'ESG Analytics', icon: BarChart3 },
  ],
  ROLE_CUSTOMER: [
    { key: 'flash-deals', label: 'Flash Deals Feed', icon: Zap },
    { key: 'my-claims', label: 'My Claim Tickets', icon: Ticket },
  ],
  ROLE_NGO: [
    { key: 'available-surplus', label: 'Available Surplus', icon: HeartHandshake },
    { key: 'claimed-dispatches', label: 'Claimed Dispatches', icon: Truck },
  ],
}

function initialsOf(name) {
  return (
    String(name || '?')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || '?'
  )
}

export default function Navbar({ currentUser, activeView, onNavigate, onNavigateHome, onSignOut }) {
  const RoleIcon = ROLE_ICONS[currentUser.role] || Store
  const navLinks = NAV_LINKS_BY_ROLE[currentUser.role] || []
  const displayName =
    currentUser.role === 'ROLE_NGO' && currentUser.organizationName
      ? currentUser.organizationName
      : currentUser.fullName

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-xl shadow-sm">
      <div className="page-container flex min-h-[80px] flex-wrap items-center justify-between gap-x-4 gap-y-3 py-4">
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex items-center rounded-lg py-0.5"
          aria-label="ResQStock home"
        >
          <Logo height={38} />
        </button>

        <nav
          aria-label="Primary"
          className="order-3 -mx-1 flex w-full items-center gap-1.5 overflow-x-auto px-1 md:order-none md:mx-0 md:w-auto md:overflow-visible md:px-0"
        >
          {navLinks.map(({ key, label, icon: Icon }) => {
            const isActive = activeView === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => onNavigate(key)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm transition-colors duration-200 ${
                  isActive
                    ? 'font-semibold text-amberbrand'
                    : 'font-medium text-muted hover:bg-ice-soft/70 hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-xl bg-amberbrand-tint border border-amberbrand/20"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon size={16} strokeWidth={isActive ? 2.25 : 1.75} />
                  {label}
                </span>
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-3.5">
          <span className="hidden items-center gap-1.5 rounded-full border border-anchor/20 bg-ice px-3 py-1.5 text-[11px] font-semibold tracking-wider text-anchor sm:inline-flex">
            <RoleIcon size={13} />
            {ROLE_LABELS[currentUser.role] || currentUser.role}
          </span>

          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid h-8 w-8 place-items-center rounded-full bg-anchor text-xs font-bold text-white"
            >
              {initialsOf(displayName)}
            </span>
            <span className="hidden max-w-[140px] truncate text-sm font-medium text-ink lg:block">
              {displayName}
            </span>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-muted transition-colors duration-200 hover:bg-danger-bg hover:text-danger"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  )
}