import {
  CalendarRange,
  Camera,
  Flame,
  House,
  Plus,
  ShoppingCart,
  UserRound,
} from "lucide-react";
import { bottomNavItems, homeBottomNavItems } from "../styles/theme";

const iconMap = {
  home: House,
  plan: CalendarRange,
  cart: ShoppingCart,
  profile: UserRound,
  snap: Camera,
  add: Plus,
  plans: CalendarRange,
  streaks: Flame,
};

export function BottomNav({
  activeTab = "cart",
  variant = "default",
  onPlansClick = () => {},
}) {
  const navItems = variant === "home" ? homeBottomNavItems : bottomNavItems;

  return (
    <nav
      className={`bottom-nav${variant === "home" ? " is-home" : ""}`}
      aria-label="Main Navigation"
    >
      {navItems.map((item) => {
        const Icon = iconMap[item.id];
        const isActive = item.id === activeTab;
        const isPlansAction = variant === "home" && item.id === "plans";
        const isStaticHomeItem = variant === "home" && !isPlansAction;
        const tabIndex = variant === "home" ? (isPlansAction ? 0 : -1) : 0;

        return (
          <button
            key={item.id}
            type="button"
            className={`bottom-nav-btn${isActive ? " is-active" : ""}${variant === "home" ? " is-home-item" : ""}${item.isFab ? " is-fab" : ""}${isStaticHomeItem ? " is-static" : ""}`}
            aria-current={isActive ? "page" : undefined}
            aria-disabled={isStaticHomeItem ? "true" : undefined}
            tabIndex={tabIndex}
            onClick={isPlansAction ? onPlansClick : undefined}
          >
            {item.isFab ? (
              <span className="bottom-nav-fab-circle" aria-hidden="true">
                <Icon size={20} />
              </span>
            ) : (
              <Icon size={18} aria-hidden="true" />
            )}
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
