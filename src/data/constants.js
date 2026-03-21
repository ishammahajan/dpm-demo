export const budgetDefaults = {
  spentSoFar: 2340,
  currency: "₹",
};

export const defaultMonthlyBudgetLimit = 5000;
export const defaultWalletBalance = 1500;

// Legacy fallback object for callers that still expect the original shape.
export const userBudget = {
  monthlyLimit: defaultMonthlyBudgetLimit,
  ...budgetDefaults,
};

export const deliveryPartner = {
  name: "Swiggy Instamart",
  shortName: "Swiggy",
};

export const estimatedDelivery = "8-12 mins";

// Toggle this during demos/dev to enable or disable presentation mode UI and autoplay.
export const demoModeEnabled = false;
