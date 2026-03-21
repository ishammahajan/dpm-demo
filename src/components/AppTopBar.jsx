import { useEffect, useRef, useState } from "react";
import { CalendarDays, Info, Wallet } from "lucide-react";
import { getDisplayDate } from "../styles/theme";

export function AppTopBar({
  dateLabel = getDisplayDate(),
  walletBalance = 1500,
  userName = "Guest",
}) {
  const [isWalletTooltipOpen, setIsWalletTooltipOpen] = useState(false);
  const walletTooltipRef = useRef(null);
  const trimmedName = userName.trim();
  const avatarLabel = (trimmedName[0] || "G").toUpperCase();
  const safeWalletBalance = Number.isFinite(walletBalance) ? walletBalance : 1500;
  const formattedWalletBalance = safeWalletBalance.toLocaleString("en-IN");

  useEffect(() => {
    if (!isWalletTooltipOpen) {
      return undefined;
    }

    const handleDocumentMouseDown = (event) => {
      if (walletTooltipRef.current && !walletTooltipRef.current.contains(event.target)) {
        setIsWalletTooltipOpen(false);
      }
    };

    document.addEventListener("mousedown", handleDocumentMouseDown);

    return () => {
      document.removeEventListener("mousedown", handleDocumentMouseDown);
    };
  }, [isWalletTooltipOpen]);

  return (
    <header className="app-top-bar">
      <div className="brand-block">
        <span className="brand-icon-wrap">
          <img src="/healthify-logo.jpeg" alt="Healthify logo" className="brand-logo" />
        </span>
        <div>
          <p className="brand-name">Healthify</p>
          <p className="brand-subtitle">Recipe to Doorstep</p>
        </div>
      </div>

      <div className="top-bar-meta">
        <span className="date-chip" aria-label={`Today ${dateLabel}`}>
          <CalendarDays size={14} />
          {dateLabel}
        </span>
        <div className="wallet-chip-group" ref={walletTooltipRef}>
          <span className="wallet-chip" aria-label={`Wallet balance rupees ${formattedWalletBalance}`}>
            <Wallet size={14} />
            {`₹${formattedWalletBalance}`}
          </span>
          <button
            type="button"
            className="wallet-tooltip-trigger"
            aria-label="Why wallet"
            aria-expanded={isWalletTooltipOpen}
            onClick={() => setIsWalletTooltipOpen((isOpen) => !isOpen)}
          >
            <Info size={12} />
          </button>
          {isWalletTooltipOpen ? (
            <div className="wallet-tooltip-popover" role="tooltip">
              Pre-loaded wallet = one-tap ordering. No payment screens, no friction.
            </div>
          ) : null}
        </div>
        <span className="avatar-chip" aria-label={`${trimmedName} profile`}>
          {avatarLabel}
        </span>
      </div>
    </header>
  );
}
