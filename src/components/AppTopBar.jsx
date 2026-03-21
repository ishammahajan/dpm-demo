import { CalendarDays, Wallet } from "lucide-react";
import { getDisplayDate } from "../styles/theme";

export function AppTopBar({
  dateLabel = getDisplayDate(),
  walletBalance = 1500,
  userName = "Guest",
}) {
  const trimmedName = userName.trim();
  const avatarLabel = (trimmedName[0] || "G").toUpperCase();
  const safeWalletBalance = Number.isFinite(walletBalance) ? walletBalance : 1500;
  const formattedWalletBalance = safeWalletBalance.toLocaleString("en-IN");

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
        <span className="wallet-chip" aria-label={`Wallet balance rupees ${formattedWalletBalance}`}>
          <Wallet size={14} />
          {`₹${formattedWalletBalance}`}
        </span>
        <span className="avatar-chip" aria-label={`${trimmedName} profile`}>
          {avatarLabel}
        </span>
      </div>
    </header>
  );
}
