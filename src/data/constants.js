export const budgetDefaults = {
  spentSoFar: 2340,
  currency: "₹",
};

export const defaultMonthlyBudgetLimit = 5000;

// Legacy fallback object for callers that still expect the original shape.
export const userBudget = {
  monthlyLimit: defaultMonthlyBudgetLimit,
  ...budgetDefaults,
};

export const platforms = ["blinkit", "zepto", "swiggy"];

export const platformDisplayNames = {
  blinkit: "Blinkit",
  zepto: "Zepto",
  swiggy: "Swiggy Instamart",
};

// Toggle this during demos/dev to enable or disable presentation mode UI and autoplay.
export const demoModeEnabled = false;
