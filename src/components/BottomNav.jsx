import {
  CalendarRange,
  House,
  ShoppingCart,
  UserRound,
} from 'lucide-react'
import { bottomNavItems } from '../styles/theme'

const iconMap = {
  home: House,
  plan: CalendarRange,
  cart: ShoppingCart,
  profile: UserRound,
}

export function BottomNav({ activeTab = 'cart' }) {
  return (
    <nav className="bottom-nav" aria-label="Main Navigation">
      {bottomNavItems.map((item) => {
        const Icon = iconMap[item.id]
        const isActive = item.id === activeTab

        return (
          <button
            key={item.id}
            type="button"
            className={`bottom-nav-btn${isActive ? ' is-active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
