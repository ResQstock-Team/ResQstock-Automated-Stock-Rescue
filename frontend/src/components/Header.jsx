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
  UserCircle,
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

export default function Header({ currentUser, activeView, onNavigate, onNavigateHome, onSignOut }) {
  const RoleIcon = ROLE_ICONS[currentUser.role] || UserCircle
  const navLinks = NAV_LINKS_BY_ROLE[currentUser.role] || []
  const displayName =
    currentUser.role === 'ROLE_NGO' && currentUser.organizationName
      ? currentUser.organizationName
      : currentUser.fullName

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between flex-wrap gap-3">
        <button onClick={onNavigateHome} className="flex items-center" aria-label="ResQStock home">
          <Logo />
        </button>

        <nav className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 flex-wrap">
          {navLinks.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => onNavigate(key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeView === key
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden sm:flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-brand-100 text-brand-700 border border-brand-500">
            <RoleIcon size={14} />
            {ROLE_LABELS[currentUser.role] || currentUser.role}
          </span>

          <div className="flex items-center gap-1.5 text-sm text-gray-700">
            <UserCircle size={18} className="text-gray-400" />
            <span className="font-medium max-w-[140px] truncate">{displayName}</span>
          </div>

          <button
            onClick={onSignOut}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-red-600 transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </div>
    </header>
  )
}
