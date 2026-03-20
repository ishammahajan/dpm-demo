export const theme = {
  colors: {
    primaryGreen: "#2DB544",
    darkBackground: "#111827",
    cardBackground: "#FFFFFF",
    surfaceBackground: "#F8FAFC",
    shellBackground: "#E7ECF2",
    textHeading: "#111827",
    textBody: "#374151",
    textMuted: "#6B7280",
    riaBubble: "#E8F5E9",
    danger: "#EF4444",
    success: "#10B981",
    budgetTrack: "#E5E7EB",
  },
  gradients: {
    budgetFill: "linear-gradient(90deg, #2DB544 0%, #10B981 100%)",
  },
  layout: {
    mobileMaxWidth: 430,
  },
};

export const bottomNavItems = [
  { id: "home", label: "Home" },
  { id: "plan", label: "Plan" },
  { id: "cart", label: "Cart" },
  { id: "profile", label: "Profile" },
];

export const homeBottomNavItems = [
  { id: "home", label: "Home" },
  { id: "snap", label: "Snap" },
  { id: "add", label: "+", isFab: true },
  { id: "plans", label: "Plans" },
  { id: "streaks", label: "Streaks" },
];

export function getDisplayDate(date = new Date()) {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}
