import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion as Motion } from "motion/react";
import { OPENROUTER_API_KEY } from "./api/config";
import { generateMealPlan } from "./api/generateMeal";
import { AppTopBar } from "./components/AppTopBar";
import { BottomNav } from "./components/BottomNav";
import { Toast } from "./components/Toast";
import {
  budgetDefaults,
  defaultWalletBalance,
  deliveryPartner,
  demoModeEnabled,
} from "./data/constants";
import { fallbackMealData } from "./data/fallbackMeal";
import { MealPlanScreen } from "./screens/MealPlanScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { OnboardingFlow } from "./screens/OnboardingFlow";
import { OrderConfirmScreen } from "./screens/OrderConfirmScreen";
import { PantryCheckScreen } from "./screens/PantryCheckScreen";
import { PriceCompareScreen } from "./screens/PriceCompareScreen";
import { theme } from "./styles/theme";

const QUICK_PICKER_OPTIONS = [
  "High Protein Dinner",
  "Vegetarian Lunch",
  "South Indian Breakfast",
  "Low Carb Snack",
  "Quick 15-min Meal",
];
const MIN_PLANNING_DAYS = 3;
const MAX_PLANNING_DAYS = 7;
const DEFAULT_PLANNING_DAYS = 3;
const MIN_ONBOARDING_CALORIES = 1200;
const MAX_ONBOARDING_CALORIES = 3000;
const ONBOARDING_HANDOFF_DELAY_MS = 850;
const DEFAULT_USER_PREFERENCES = {
  dietaryPreference: "Vegetarian",
  calorieTarget: 1800,
  macroPriority: "Balanced",
  durationDays: 5,
  monthlyBudget: 5000,
};
const HOME_TRACKER_COUNTER_CONFIG = {
  "track-food": {
    defaultValue: 2,
    step: 1,
  },
  workout: {
    defaultValue: 1,
    step: 1,
  },
  steps: {
    defaultValue: 4500,
    step: 500,
  },
  sleep: {
    defaultValue: 7,
    step: 1,
  },
  water: {
    defaultValue: 4,
    step: 1,
  },
};

function normalizeTrackerCount(counterValue) {
  const parsedCounterValue = Number.parseInt(String(counterValue), 10);

  if (!Number.isFinite(parsedCounterValue) || parsedCounterValue < 0) {
    return 0;
  }

  return parsedCounterValue;
}

function resolveTrackerStep(trackerConfig) {
  const parsedStep = Number.parseInt(String(trackerConfig?.step), 10);

  if (!Number.isFinite(parsedStep) || parsedStep <= 0) {
    return 1;
  }

  return parsedStep;
}

function createInitialHomeTrackerCounts() {
  return Object.entries(HOME_TRACKER_COUNTER_CONFIG).reduce(
    (trackerCounts, [trackerId, trackerConfig]) => {
      trackerCounts[trackerId] = normalizeTrackerCount(trackerConfig.defaultValue);
      return trackerCounts;
    },
    {},
  );
}

const IS_FALLBACK_ONLY_MODE = OPENROUTER_API_KEY.trim().length === 0;
const FALLBACK_MODE_MESSAGE =
  "Fallback demo mode active. Add VITE_OPENROUTER_KEY to regenerate plans.";
const GENERATION_FAILURE_MESSAGE = "Couldn't generate - using current plan";
const ONBOARDING_GENERATION_FAILURE_MESSAGE =
  "Couldn't generate - using fallback demo plan.";
const SCREEN_ORDER = {
  home: 0,
  onboarding: 1,
  "meal-plan": 2,
  "pantry-check": 3,
  "price-compare": 4,
  "order-confirm": 5,
};
const INITIAL_ORDER_LIFECYCLE_STATE = {
  isPlacingOrder: false,
  isOrderComplete: false,
  isConfettiVisible: false,
};
const PRESENTATION_BASE_STEP_MS = 5000;
const ORDER_PLACEMENT_LOADING_MS = 1000;
const ORDER_PLACEMENT_CONFETTI_MS = 3000;
const PRESENTATION_SCREEN_4_BUFFER_MS = 1200;
const PRESENTATION_SCREEN_4_STEP_MS = Math.max(
  PRESENTATION_BASE_STEP_MS,
  ORDER_PLACEMENT_LOADING_MS +
  ORDER_PLACEMENT_CONFETTI_MS +
  PRESENTATION_SCREEN_4_BUFFER_MS,
);
const PRESENTATION_PLACE_ORDER_DELAY_MS = 420;
const INITIAL_PRESENTATION_MODE_STATE = {
  isActive: false,
  stepIndex: 0,
  startedAt: 0,
  lastStopReason: "idle",
};
const PRESENTATION_STEP_SEQUENCE = [
  {
    key: "screen-1",
    screen: "meal-plan",
    delayMs: PRESENTATION_BASE_STEP_MS,
  },
  {
    key: "screen-2",
    screen: "pantry-check",
    delayMs: PRESENTATION_BASE_STEP_MS,
  },
  {
    key: "screen-3",
    screen: "price-compare",
    delayMs: PRESENTATION_BASE_STEP_MS,
  },
  {
    key: "screen-4",
    screen: "order-confirm",
    delayMs: PRESENTATION_SCREEN_4_STEP_MS,
  },
];
const PRESENTATION_STEP_ANNOTATIONS = {
  "screen-1":
    "Start with today's AI meal plan, then move straight into a pantry check to close the intent-to-action gap.",
  "screen-2":
    "Pantry gap check: we mark what's already at home so only truly missing ingredients go into the cart.",
  "screen-3":
    "Price intelligence: compare live brand options and apply the smart swap to save money without losing nutrition.",
  "screen-4":
    "Confirmation payoff: place the order, celebrate, and let Ria auto-log the meal progress for the user.",
};
const PRESENTATION_STEP_TITLES = {
  "screen-1": "Meal Plan",
  "screen-2": "Pantry Check",
  "screen-3": "Price Compare",
  "screen-4": "Order Confirm",
};

const screenTransitionVariants = {
  initial: (direction) => ({
    opacity: 0.45,
    x: direction > 0 ? "12%" : "-12%",
  }),
  animate: {
    opacity: 1,
    x: "0%",
    transition: {
      duration: 0.3,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: (direction) => ({
    opacity: 0.45,
    x: direction > 0 ? "-12%" : "12%",
    transition: {
      duration: 0.24,
      ease: [0.4, 0, 1, 1],
    },
  }),
};

function clampPlanningDayCount(dayCount) {
  const parsedDayCount = Number.parseInt(String(dayCount), 10);

  if (!Number.isFinite(parsedDayCount)) {
    return DEFAULT_PLANNING_DAYS;
  }

  return Math.min(MAX_PLANNING_DAYS, Math.max(MIN_PLANNING_DAYS, parsedDayCount));
}

function clampCalorieTarget(calorieTarget) {
  const parsedCalorieTarget = Number.parseInt(String(calorieTarget), 10);

  if (!Number.isFinite(parsedCalorieTarget)) {
    return DEFAULT_USER_PREFERENCES.calorieTarget;
  }

  return Math.min(
    MAX_ONBOARDING_CALORIES,
    Math.max(MIN_ONBOARDING_CALORIES, parsedCalorieTarget),
  );
}

function normalizeMonthlyBudget(monthlyBudget) {
  const parsedMonthlyBudget = Number.parseInt(String(monthlyBudget), 10);

  if (!Number.isFinite(parsedMonthlyBudget) || parsedMonthlyBudget <= 0) {
    return DEFAULT_USER_PREFERENCES.monthlyBudget;
  }

  return parsedMonthlyBudget;
}

function normalizeOnboardingPreferences(preferences) {
  const dietaryPreference =
    typeof preferences?.dietaryPreference === "string" &&
      preferences.dietaryPreference.trim().length > 0
      ? preferences.dietaryPreference.trim()
      : DEFAULT_USER_PREFERENCES.dietaryPreference;
  const macroPriority =
    typeof preferences?.macroPriority === "string" &&
      preferences.macroPriority.trim().length > 0
      ? preferences.macroPriority.trim()
      : DEFAULT_USER_PREFERENCES.macroPriority;

  return {
    dietaryPreference,
    calorieTarget: clampCalorieTarget(preferences?.calorieTarget),
    macroPriority,
    durationDays: clampPlanningDayCount(preferences?.durationDays),
    monthlyBudget: normalizeMonthlyBudget(preferences?.monthlyBudget),
  };
}

function createPantrySelections(ingredients) {
  if (!Array.isArray(ingredients)) {
    return {};
  }

  return ingredients.reduce((selections, ingredient) => {
    if (ingredient?.id === undefined || ingredient?.id === null) {
      return selections;
    }

    selections[String(ingredient.id)] = Boolean(ingredient.inPantry);
    return selections;
  }, {});
}

function deriveBuyIngredientIds(ingredients, pantrySelections) {
  if (!Array.isArray(ingredients)) {
    return [];
  }

  const seenIds = new Set();

  return ingredients.reduce((buyIngredientIds, ingredient) => {
    const ingredientId = ingredient?.id;

    if (ingredientId === undefined || ingredientId === null) {
      return buyIngredientIds;
    }

    const key = String(ingredientId);

    if (seenIds.has(key)) {
      return buyIngredientIds;
    }

    seenIds.add(key);

    const isInPantry = Object.hasOwn(pantrySelections, key)
      ? Boolean(pantrySelections[key])
      : Boolean(ingredient?.inPantry);

    if (!isInPantry) {
      buyIngredientIds.push(key);
    }

    return buyIngredientIds;
  }, []);
}

function createIngredientBrandsById(ingredients) {
  if (!Array.isArray(ingredients)) {
    return {};
  }

  return ingredients.reduce((brandsById, ingredient) => {
    const ingredientId = ingredient?.id;

    if (ingredientId === undefined || ingredientId === null) {
      return brandsById;
    }

    const key = String(ingredientId);
    const brands = ingredient?.brands;

    brandsById[key] = Array.isArray(brands) ? brands : [];
    return brandsById;
  }, {});
}

function getCheapestBrandIndex(brands) {
  if (!Array.isArray(brands) || brands.length === 0) {
    return 0;
  }

  const cheapestBrand = brands.reduce((currentCheapestBrand, brand, index) => {
    const currentPrice = brand?.price;

    if (!Number.isFinite(currentPrice) || currentPrice < 0) {
      return currentCheapestBrand;
    }

    if (
      currentCheapestBrand === null ||
      currentPrice < currentCheapestBrand.price
    ) {
      return { index, price: currentPrice };
    }

    return currentCheapestBrand;
  }, null);

  return cheapestBrand?.index ?? 0;
}

function isValidBrandSelection(brandIndex, brands) {
  if (!Number.isInteger(brandIndex)) {
    return false;
  }

  if (!Array.isArray(brands) || brandIndex < 0 || brandIndex >= brands.length) {
    return false;
  }

  const selectedPrice = brands?.[brandIndex]?.price;
  return Number.isFinite(selectedPrice) && selectedPrice >= 0;
}

function hasValidSwapData(swap) {
  if (!swap || typeof swap !== "object") {
    return false;
  }

  return Array.isArray(swap.brands) && normalizeBrands(swap.brands).length > 0;
}

function normalizeBrands(brands) {
  if (!Array.isArray(brands)) {
    return [];
  }

  return brands.reduce((normalizedBrands, brand) => {
    if (!brand || typeof brand !== "object") {
      return normalizedBrands;
    }

    const price = brand?.price;
    const name =
      typeof brand?.name === "string" && brand.name.trim().length > 0
        ? brand.name.trim()
        : "";
    const qty =
      typeof brand?.qty === "string" && brand.qty.trim().length > 0
        ? brand.qty.trim()
        : "";

    if (name && qty && Number.isFinite(price) && price >= 0) {
      normalizedBrands.push({
        name,
        qty,
        price,
      });
    }

    return normalizedBrands;
  }, []);
}

function normalizeLegacyPlatformPricesToBrands(platformPrices, fallbackQty) {
  if (!platformPrices || typeof platformPrices !== "object") {
    return [];
  }

  const resolvedQty =
    typeof fallbackQty === "string" && fallbackQty.trim().length > 0
      ? fallbackQty
      : "Qty not available";

  return Object.entries(platformPrices).reduce((brands, [name, price]) => {
    if (
      typeof name === "string" &&
      name.trim().length > 0 &&
      Number.isFinite(price) &&
      price >= 0
    ) {
      brands.push({
        name: name.trim(),
        qty: resolvedQty,
        price,
      });
    }

    return brands;
  }, []);
}

function normalizeConfirmedLineItems(lineItems) {
  if (!Array.isArray(lineItems)) {
    return [];
  }

  return lineItems.reduce((normalizedLineItems, lineItem) => {
    if (lineItem?.ingredientId === undefined || lineItem?.ingredientId === null) {
      return normalizedLineItems;
    }

    const ingredientId = String(lineItem.ingredientId);
    const normalizedBrands = normalizeBrands(lineItem?.brands);
    const resolvedBrands =
      normalizedBrands.length > 0
        ? normalizedBrands
        : normalizeLegacyPlatformPricesToBrands(
          lineItem?.platformPrices,
          lineItem?.ingredientQty,
        );
    const hasExplicitBrandSelection = isValidBrandSelection(
      lineItem?.selectedBrandIndex,
      resolvedBrands,
    );
    const resolvedSelectedBrandIndex = hasExplicitBrandSelection
      ? lineItem.selectedBrandIndex
      : getCheapestBrandIndex(resolvedBrands);
    const selectedBrand = resolvedBrands[resolvedSelectedBrandIndex];
    const selectedPrice = selectedBrand?.price;
    const fallbackSelectedPrice =
      Number.isFinite(lineItem?.selectedPrice) && lineItem.selectedPrice >= 0
        ? lineItem.selectedPrice
        : 0;
    const safeSelectedPrice =
      Number.isFinite(selectedPrice) && selectedPrice >= 0
        ? selectedPrice
        : fallbackSelectedPrice;
    const selectedBrandName =
      typeof selectedBrand?.name === "string" && selectedBrand.name.trim().length > 0
        ? selectedBrand.name
        : typeof lineItem?.selectedBrandName === "string" &&
          lineItem.selectedBrandName.trim().length > 0
          ? lineItem.selectedBrandName
          : "Brand";
    const swapSavings =
      Number.isFinite(lineItem?.swapSavings) && lineItem.swapSavings > 0
        ? lineItem.swapSavings
        : 0;
    const normalizedSwapBrands = normalizeBrands(lineItem?.swap?.brands);
    const resolvedSwapBrands =
      normalizedSwapBrands.length > 0
        ? normalizedSwapBrands
        : normalizeLegacyPlatformPricesToBrands(
          lineItem?.swap?.prices,
          lineItem?.swap?.qty,
        );
    const hasResolvedSwapData =
      lineItem?.swap &&
      typeof lineItem.swap === "object" &&
      resolvedSwapBrands.length > 0;

    normalizedLineItems.push({
      ingredientId,
      ingredientName:
        typeof lineItem?.ingredientName === "string" &&
          lineItem.ingredientName.trim().length > 0
          ? lineItem.ingredientName
          : "Ingredient",
      ingredientQty:
        typeof lineItem?.ingredientQty === "string" &&
          lineItem.ingredientQty.trim().length > 0
          ? lineItem.ingredientQty
          : "Qty not available",
      originalIngredientName:
        typeof lineItem?.originalIngredientName === "string" &&
          lineItem.originalIngredientName.trim().length > 0
          ? lineItem.originalIngredientName
          : "Ingredient",
      originalIngredientQty:
        typeof lineItem?.originalIngredientQty === "string" &&
          lineItem.originalIngredientQty.trim().length > 0
          ? lineItem.originalIngredientQty
          : "Qty not available",
      selectedBrandIndex: resolvedSelectedBrandIndex,
      selectedBrandName,
      selectedPrice: safeSelectedPrice,
      brands: resolvedBrands,
      isSwapApplied: Boolean(lineItem?.isSwapApplied),
      swapSavings,
      swap: hasResolvedSwapData
        ? {
          name: lineItem.swap.name,
          qty: lineItem.swap.qty,
          brands: resolvedSwapBrands,
          savings:
            Number.isFinite(lineItem.swap.savings) && lineItem.swap.savings > 0
              ? lineItem.swap.savings
              : 0,
        }
        : null,
    });

    return normalizedLineItems;
  }, []);
}

function createPresentationCartSummary({
  ingredients,
  buyIngredientIds,
  selectedBrandByIngredientId,
  swapAcceptanceByIngredientId,
}) {
  const safeIngredients = Array.isArray(ingredients) ? ingredients : [];
  const safeBuyIngredientIds = Array.isArray(buyIngredientIds)
    ? buyIngredientIds
    : [];

  const ingredientMap = safeIngredients.reduce((nextMap, ingredient) => {
    const ingredientId = ingredient?.id;

    if (ingredientId === undefined || ingredientId === null) {
      return nextMap;
    }

    nextMap[String(ingredientId)] = ingredient;
    return nextMap;
  }, {});

  const lineItems = safeBuyIngredientIds.reduce((nextLineItems, ingredientId) => {
    const key = String(ingredientId);
    const ingredient = ingredientMap[key];

    if (!ingredient) {
      return nextLineItems;
    }

    const swap = ingredient?.swap;
    const isSwapAccepted = Boolean(swapAcceptanceByIngredientId?.[key]);
    const canApplySwap = isSwapAccepted && hasValidSwapData(swap);
    const resolvedName = canApplySwap ? swap?.name : ingredient?.name;
    const resolvedQty = canApplySwap ? swap?.qty : ingredient?.qty;
    const normalizedBrands = normalizeBrands(
      canApplySwap ? swap?.brands : ingredient?.brands,
    );
    const selectedBrandIndex = isValidBrandSelection(
      selectedBrandByIngredientId?.[key],
      normalizedBrands,
    )
      ? selectedBrandByIngredientId[key]
      : getCheapestBrandIndex(normalizedBrands);
    const selectedBrand = normalizedBrands[selectedBrandIndex];
    const selectedPrice = selectedBrand?.price;
    const safeSelectedPrice =
      Number.isFinite(selectedPrice) && selectedPrice >= 0 ? selectedPrice : 0;

    nextLineItems.push({
      ingredientId: key,
      ingredientName:
        typeof resolvedName === "string" && resolvedName.trim().length > 0
          ? resolvedName
          : "Ingredient",
      ingredientQty:
        typeof resolvedQty === "string" && resolvedQty.trim().length > 0
          ? resolvedQty
          : "Qty not available",
      originalIngredientName:
        typeof ingredient?.name === "string" && ingredient.name.trim().length > 0
          ? ingredient.name
          : "Ingredient",
      originalIngredientQty:
        typeof ingredient?.qty === "string" && ingredient.qty.trim().length > 0
          ? ingredient.qty
          : "Qty not available",
      selectedBrandIndex,
      selectedBrandName:
        typeof selectedBrand?.name === "string" &&
          selectedBrand.name.trim().length > 0
          ? selectedBrand.name
          : "Brand",
      selectedPrice: safeSelectedPrice,
      brands: normalizedBrands,
      isSwapApplied: canApplySwap,
      swapSavings:
        canApplySwap && Number.isFinite(swap?.savings) && swap.savings > 0
          ? swap.savings
          : 0,
      swap: hasValidSwapData(swap)
        ? {
          name: swap.name,
          qty: swap.qty,
          brands: normalizeBrands(swap.brands),
          savings:
            Number.isFinite(swap.savings) && swap.savings > 0
              ? swap.savings
              : 0,
        }
        : null,
    });

    return nextLineItems;
  }, []);

  const cartTotal = lineItems.reduce(
    (runningTotal, lineItem) => runningTotal + lineItem.selectedPrice,
    0,
  );
  const totalSavings = lineItems.reduce((runningSavings, lineItem) => {
    if (!lineItem.isSwapApplied || !Number.isFinite(lineItem.swapSavings)) {
      return runningSavings;
    }

    return runningSavings + Math.max(lineItem.swapSavings, 0);
  }, 0);

  const selectedBrandSnapshot = lineItems.reduce(
    (brandSelections, lineItem) => {
      brandSelections[lineItem.ingredientId] = lineItem.selectedBrandIndex;
      return brandSelections;
    },
    {},
  );

  const swapAcceptanceSnapshot = lineItems.reduce((swapSelections, lineItem) => {
    swapSelections[lineItem.ingredientId] = Boolean(lineItem.isSwapApplied);
    return swapSelections;
  }, {});

  return {
    cartTotal,
    totalSavings,
    itemCount: lineItems.length,
    selectedBrandByIngredientId: selectedBrandSnapshot,
    swapAcceptanceByIngredientId: swapAcceptanceSnapshot,
    lineItems,
  };
}

function isPresentationInteraction(options) {
  return options?.source === "presentation";
}

function getPresentationStopMessage(stopReason) {
  if (stopReason === "cancelled") {
    return "Presentation mode stopped.";
  }

  if (stopReason === "manual-interaction") {
    return "Presentation mode stopped after manual interaction.";
  }

  if (stopReason === "completed") {
    return "Presentation mode finished successfully.";
  }

  if (stopReason === "no-items") {
    return "Presentation mode stopped because no buyable items were available.";
  }

  if (stopReason === "handler-missing") {
    return "Presentation mode stopped because required actions were unavailable.";
  }

  return "Presentation mode ended.";
}

function resolveWalletDeductionAmount(cartTotal, confirmedCartSummary) {
  if (Number.isFinite(cartTotal) && cartTotal >= 0) {
    return cartTotal;
  }

  if (
    Number.isFinite(confirmedCartSummary?.cartTotal) &&
    confirmedCartSummary.cartTotal >= 0
  ) {
    return confirmedCartSummary.cartTotal;
  }

  if (!Array.isArray(confirmedCartSummary?.lineItems)) {
    return 0;
  }

  return confirmedCartSummary.lineItems.reduce((runningTotal, lineItem) => {
    const selectedPrice = lineItem?.selectedPrice;

    if (!Number.isFinite(selectedPrice) || selectedPrice < 0) {
      return runningTotal;
    }

    return runningTotal + selectedPrice;
  }, 0);
}

function App() {
  const isDemoModeEnabled = demoModeEnabled;

  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [userPreferences, setUserPreferences] = useState(() => ({
    ...DEFAULT_USER_PREFERENCES,
  }));
  const [mealData, setMealData] = useState(() => fallbackMealData);
  const [currentScreen, setCurrentScreen] = useState(() =>
    hasOnboarded ? "meal-plan" : "home",
  );
  const [transitionDirection, setTransitionDirection] = useState(1);
  const [pantrySelections, setPantrySelections] = useState(() =>
    createPantrySelections(fallbackMealData.ingredients),
  );
  const [selectedBrandByIngredientId, setSelectedBrandByIngredientId] =
    useState({});
  const [swapAcceptanceByIngredientId, setSwapAcceptanceByIngredientId] =
    useState({});
  const [confirmedCartSummary, setConfirmedCartSummary] = useState(null);
  const [walletBalance, setWalletBalance] = useState(defaultWalletBalance);
  const [orderLifecycleState, setOrderLifecycleState] = useState(() => ({
    ...INITIAL_ORDER_LIFECYCLE_STATE,
  }));
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeQuickPick, setActiveQuickPick] = useState("");
  const [selectedDayCount, setSelectedDayCount] = useState(
    DEFAULT_PLANNING_DAYS,
  );
  const [, setGenerationPreference] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [homeTrackerCounts, setHomeTrackerCounts] = useState(
    createInitialHomeTrackerCounts,
  );
  const [presentationModeState, setPresentationModeState] = useState(() => ({
    ...INITIAL_PRESENTATION_MODE_STATE,
  }));
  const [presentationLiveMessage, setPresentationLiveMessage] = useState("");
  const latestRequestRef = useRef(0);
  const orderLifecycleTimeoutIdsRef = useRef([]);
  const presentationTimeoutIdsRef = useRef([]);
  const presentationExecutedStepRef = useRef(-1);
  const presentationActionHandlersRef = useRef(null);

  const clearOrderLifecycleTimers = useCallback(() => {
    orderLifecycleTimeoutIdsRef.current.forEach((timeoutId) => {
      window.clearTimeout(timeoutId);
    });

    orderLifecycleTimeoutIdsRef.current = [];
  }, []);

  const clearPresentationTimers = useCallback(() => {
    presentationTimeoutIdsRef.current.forEach((timeoutId) => {
      window.clearTimeout(timeoutId);
    });

    presentationTimeoutIdsRef.current = [];
  }, []);

  const stopPresentationMode = useCallback(
    (reason = "manual-interaction") => {
      clearPresentationTimers();
      presentationExecutedStepRef.current = -1;

      setPresentationModeState((previousState) => {
        if (!previousState.isActive) {
          return previousState;
        }

        return {
          ...INITIAL_PRESENTATION_MODE_STATE,
          lastStopReason: reason,
        };
      });
    },
    [clearPresentationTimers],
  );

  function cancelPresentationMode() {
    stopPresentationMode("cancelled");
  }

  const handleTrackerIncrement = useCallback((trackerId) => {
    if (!Object.hasOwn(HOME_TRACKER_COUNTER_CONFIG, trackerId)) {
      return;
    }

    const trackerConfig = HOME_TRACKER_COUNTER_CONFIG[trackerId];
    const trackerStep = resolveTrackerStep(trackerConfig);

    setHomeTrackerCounts((previousCounts) => {
      const safePreviousCount = normalizeTrackerCount(previousCounts?.[trackerId]);

      return {
        ...previousCounts,
        [trackerId]: safePreviousCount + trackerStep,
      };
    });
  }, []);

  const handleTrackerDecrement = useCallback((trackerId) => {
    if (!Object.hasOwn(HOME_TRACKER_COUNTER_CONFIG, trackerId)) {
      return;
    }

    const trackerConfig = HOME_TRACKER_COUNTER_CONFIG[trackerId];
    const trackerStep = resolveTrackerStep(trackerConfig);

    setHomeTrackerCounts((previousCounts) => {
      const safePreviousCount = normalizeTrackerCount(previousCounts?.[trackerId]);

      return {
        ...previousCounts,
        [trackerId]: Math.max(0, safePreviousCount - trackerStep),
      };
    });
  }, []);

  const ingredientBrandsById = useMemo(
    () => createIngredientBrandsById(mealData.ingredients),
    [mealData.ingredients],
  );

  const buyIngredientIds = useMemo(
    () => deriveBuyIngredientIds(mealData.ingredients, pantrySelections),
    [mealData.ingredients, pantrySelections],
  );

  const runtimeBudget = useMemo(
    () => ({
      limit: normalizeMonthlyBudget(userPreferences.monthlyBudget),
      spentSoFar: budgetDefaults.spentSoFar,
      currency: budgetDefaults.currency,
    }),
    [userPreferences.monthlyBudget],
  );

  useEffect(() => {
    clearOrderLifecycleTimers();
    setPantrySelections(createPantrySelections(mealData.ingredients));
    setSelectedBrandByIngredientId({});
    setSwapAcceptanceByIngredientId({});
    setConfirmedCartSummary(null);
    setOrderLifecycleState({ ...INITIAL_ORDER_LIFECYCLE_STATE });
  }, [mealData.ingredients, clearOrderLifecycleTimers]);

  useEffect(() => {
    return () => {
      clearOrderLifecycleTimers();
      clearPresentationTimers();
    };
  }, [clearOrderLifecycleTimers, clearPresentationTimers]);

  useEffect(() => {
    if (currentScreen === "order-confirm") {
      return;
    }

    clearOrderLifecycleTimers();

    setOrderLifecycleState((previousState) => {
      if (!previousState.isPlacingOrder && !previousState.isConfettiVisible) {
        return previousState;
      }

      if (previousState.isOrderComplete) {
        return {
          ...previousState,
          isPlacingOrder: false,
          isConfettiVisible: false,
        };
      }

      return { ...INITIAL_ORDER_LIFECYCLE_STATE };
    });
  }, [currentScreen, clearOrderLifecycleTimers]);

  useEffect(() => {
    setSelectedBrandByIngredientId((previousSelections) => {
      const nextSelections = {};

      buyIngredientIds.forEach((ingredientId) => {
        const previousBrandIndex = previousSelections[ingredientId];
        const brands = ingredientBrandsById[ingredientId];

        nextSelections[ingredientId] = isValidBrandSelection(
          previousBrandIndex,
          brands,
        )
          ? previousBrandIndex
          : getCheapestBrandIndex(brands);
      });

      return nextSelections;
    });

    setSwapAcceptanceByIngredientId((previousSelections) => {
      const nextSelections = {};

      buyIngredientIds.forEach((ingredientId) => {
        nextSelections[ingredientId] = Boolean(
          previousSelections[ingredientId],
        );
      });

      return nextSelections;
    });
  }, [buyIngredientIds, ingredientBrandsById]);

  useEffect(() => {
    if (!toastMessage) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setToastMessage("");
    }, 2200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [toastMessage]);

  const runMealGeneration = useCallback(
    async (
      {
        preference = "",
        dayCount = DEFAULT_PLANNING_DAYS,
        preferenceContext,
      } = {},
      options = {},
    ) => {
      if (!isPresentationInteraction(options)) {
        stopPresentationMode("manual-interaction");
      }

      const normalizedPreferenceContext = normalizeOnboardingPreferences(
        preferenceContext && typeof preferenceContext === "object"
          ? preferenceContext
          : userPreferences,
      );
      const normalizedPreference =
        typeof preference === "string" ? preference.trim() : "";
      const normalizedDayCount = clampPlanningDayCount(dayCount);

      if (IS_FALLBACK_ONLY_MODE) {
        setToastMessage(FALLBACK_MODE_MESSAGE);
        if (options.useFallbackMeal) {
          setMealData(fallbackMealData);
        }

        return {
          status: "fallback-only",
          data: options.useFallbackMeal ? fallbackMealData : null,
        };
      }

      const requestId = latestRequestRef.current + 1;
      latestRequestRef.current = requestId;
      setIsGenerating(true);

      try {
        const result = await generateMealPlan({
          dietaryPreference: normalizedPreferenceContext.dietaryPreference,
          calorieTarget: normalizedPreferenceContext.calorieTarget,
          macroPriority: normalizedPreferenceContext.macroPriority,
          durationDays: normalizedDayCount,
          monthlyBudget: normalizedPreferenceContext.monthlyBudget,
          userIntentText: normalizedPreference,
          preference: normalizedPreference,
          dayCount: normalizedDayCount,
        });

        if (requestId !== latestRequestRef.current) {
          return { status: "stale", data: null };
        }

        if (result.success && result.data) {
          setMealData(result.data);
          return { status: "success", data: result.data };
        } else {
          if (options.useFallbackMeal) {
            setMealData(fallbackMealData);
          }

          setToastMessage(
            options.failureToastMessage || GENERATION_FAILURE_MESSAGE,
          );

          return {
            status: "failed",
            data: options.useFallbackMeal ? fallbackMealData : null,
          };
        }
      } finally {
        if (requestId === latestRequestRef.current) {
          setIsGenerating(false);
        }
      }
    },
    [stopPresentationMode, userPreferences],
  );

  function handleQuickPick(label, options = {}) {
    const normalizedLabel = typeof label === "string" ? label.trim() : "";

    if (!normalizedLabel) {
      return;
    }

    setActiveQuickPick(normalizedLabel);
    setGenerationPreference(normalizedLabel);

    runMealGeneration(
      {
        preference: normalizedLabel,
        dayCount: selectedDayCount,
      },
      options,
    );
  }

  function handleCustomGenerate(preference, options = {}) {
    const normalizedPreference =
      typeof preference === "string" ? preference.trim() : "";

    setActiveQuickPick("");
    setGenerationPreference(normalizedPreference);

    runMealGeneration(
      {
        preference: normalizedPreference,
        dayCount: selectedDayCount,
      },
      options,
    );
  }

  const primaryCtaLabel = useMemo(
    () => `Get Ingredients for ${selectedDayCount} Days`,
    [selectedDayCount],
  );

  function navigateToScreen(nextScreen, options = {}) {
    if (!isPresentationInteraction(options)) {
      stopPresentationMode("manual-interaction");
    }

    const currentOrder = SCREEN_ORDER[currentScreen] ?? 0;
    const nextOrder = SCREEN_ORDER[nextScreen] ?? currentOrder;
    const nextDirection = nextOrder > currentOrder ? 1 : -1;

    setTransitionDirection(nextDirection);
    setCurrentScreen(nextScreen);
  }

  function toPantryCheck(options = {}) {
    navigateToScreen("pantry-check", options);
  }

  function toOnboarding(options = {}) {
    navigateToScreen("onboarding", options);
  }

  function toOnboardingFromHome(options = {}) {
    setUserPreferences((previousPreferences) => ({
      ...DEFAULT_USER_PREFERENCES,
      ...previousPreferences,
    }));
    toOnboarding(options);
  }

  function toPriceCompare(options = {}) {
    navigateToScreen("price-compare", options);
  }

  function toMealPlan(options = {}) {
    navigateToScreen("meal-plan", options);
  }

  function handleOnboardingComplete(options = {}) {
    setHasOnboarded(true);
    navigateToScreen("meal-plan", options);
  }

  async function handleOnboardingSubmit(preferences) {
    const normalizedPreferences = normalizeOnboardingPreferences(preferences);

    setUserPreferences((previousPreferences) => ({
      ...previousPreferences,
      ...normalizedPreferences,
    }));
    setSelectedDayCount(clampPlanningDayCount(normalizedPreferences.durationDays));
    setActiveQuickPick("");
    setGenerationPreference("");

    await new Promise((resolve) => {
      window.setTimeout(resolve, ONBOARDING_HANDOFF_DELAY_MS);
    });

    await runMealGeneration(
      {
        preference: "",
        dayCount: normalizedPreferences.durationDays,
        preferenceContext: normalizedPreferences,
      },
      {
        source: "onboarding-submit",
        useFallbackMeal: true,
        failureToastMessage: ONBOARDING_GENERATION_FAILURE_MESSAGE,
      },
    );

    handleOnboardingComplete();
  }

  function resetDownstreamFlowState() {
    clearOrderLifecycleTimers();
    setPantrySelections(createPantrySelections(mealData.ingredients));
    setSelectedBrandByIngredientId({});
    setSwapAcceptanceByIngredientId({});
    setConfirmedCartSummary(null);
    setOrderLifecycleState({ ...INITIAL_ORDER_LIFECYCLE_STATE });
  }

  function handleBackToPlanFromOrderConfirm() {
    resetDownstreamFlowState();
    toMealPlan();
  }

  function toOrderConfirm(options = {}) {
    navigateToScreen("order-confirm", options);
  }

  function handlePantryToggle(ingredientId, isInPantry, options = {}) {
    if (!isPresentationInteraction(options)) {
      stopPresentationMode("manual-interaction");
    }

    if (ingredientId === undefined || ingredientId === null) {
      return;
    }

    const key = String(ingredientId);

    setPantrySelections((previousSelections) => ({
      ...previousSelections,
      [key]: Boolean(isInPantry),
    }));
  }

  function handleComparePrices(options = {}) {
    if (!isPresentationInteraction(options)) {
      stopPresentationMode("manual-interaction");
    }

    toPriceCompare(options);
  }

  function handleBrandSelection(ingredientId, brandIndex, options = {}) {
    if (!isPresentationInteraction(options)) {
      stopPresentationMode("manual-interaction");
    }

    if (ingredientId === undefined || ingredientId === null) {
      return;
    }

    const key = String(ingredientId);
    const brands = ingredientBrandsById[key];

    if (!isValidBrandSelection(brandIndex, brands)) {
      return;
    }

    setSelectedBrandByIngredientId((previousSelections) => ({
      ...previousSelections,
      [key]: brandIndex,
    }));
  }

  function handleSwapDecision(ingredientId, isAccepted, options = {}) {
    if (!isPresentationInteraction(options)) {
      stopPresentationMode("manual-interaction");
    }

    if (ingredientId === undefined || ingredientId === null) {
      return;
    }

    const key = String(ingredientId);

    setSwapAcceptanceByIngredientId((previousSelections) => ({
      ...previousSelections,
      [key]: Boolean(isAccepted),
    }));

    if (!isAccepted) {
      return;
    }

    const ingredient = Array.isArray(mealData.ingredients)
      ? mealData.ingredients.find((candidate) => String(candidate?.id) === key)
      : null;
    const swap = ingredient?.swap;

    if (!hasValidSwapData(swap)) {
      return;
    }

    const swapBrands = normalizeBrands(swap.brands);
    const cheapestSwapBrandIndex = getCheapestBrandIndex(swapBrands);

    setSelectedBrandByIngredientId((previousSelections) => ({
      ...previousSelections,
      [key]: cheapestSwapBrandIndex,
    }));
  }

  function handleConfirmCart(summary, options = {}) {
    if (!isPresentationInteraction(options)) {
      stopPresentationMode("manual-interaction");
    }

    clearOrderLifecycleTimers();

    const normalizedLineItems = normalizeConfirmedLineItems(summary?.lineItems);
    const derivedCartTotal = normalizedLineItems.reduce(
      (runningTotal, lineItem) => runningTotal + lineItem.selectedPrice,
      0,
    );
    const derivedSavings = normalizedLineItems.reduce((runningTotal, lineItem) => {
      if (!lineItem.isSwapApplied || !Number.isFinite(lineItem.swapSavings)) {
        return runningTotal;
      }

      return runningTotal + Math.max(lineItem.swapSavings, 0);
    }, 0);

    const safeCartTotal =
      Number.isFinite(summary?.cartTotal) && summary.cartTotal >= 0
        ? summary.cartTotal
        : derivedCartTotal;
    const safeSavings =
      Number.isFinite(summary?.totalSavings) && summary.totalSavings > 0
        ? summary.totalSavings
        : derivedSavings;
    const safeItemCount =
      Number.isFinite(summary?.itemCount) && summary.itemCount >= 0
        ? summary.itemCount
        : normalizedLineItems.length;

    const selectedBrandSnapshot = normalizedLineItems.reduce(
      (brandSelections, lineItem) => {
        brandSelections[lineItem.ingredientId] = lineItem.selectedBrandIndex;
        return brandSelections;
      },
      {},
    );

    const resolvedSwapSnapshot = normalizedLineItems.reduce(
      (swapSelections, lineItem) => {
        swapSelections[lineItem.ingredientId] = {
          isSwapApplied: Boolean(lineItem.isSwapApplied),
          swapSavings: lineItem.swapSavings,
          resolvedIngredientName: lineItem.ingredientName,
          resolvedIngredientQty: lineItem.ingredientQty,
          selectedBrandIndex: lineItem.selectedBrandIndex,
          selectedBrandName: lineItem.selectedBrandName,
          selectedPrice: lineItem.selectedPrice,
        };
        return swapSelections;
      },
      {},
    );

    setConfirmedCartSummary({
      cartTotal: safeCartTotal,
      totalSavings: safeSavings,
      itemCount: safeItemCount,
      lineItems: normalizedLineItems,
      selectedBrandByIngredientId: selectedBrandSnapshot,
      resolvedSwapByIngredientId: resolvedSwapSnapshot,
      deliveryPartnerName: deliveryPartner.name,
      confirmedAt: Date.now(),
    });

    setOrderLifecycleState({ ...INITIAL_ORDER_LIFECYCLE_STATE });

    toOrderConfirm(options);
  }

  function handleWalletDeduction(amount) {
    const safeAmount = Number(amount);

    if (!Number.isFinite(safeAmount) || safeAmount <= 0) {
      return;
    }

    setWalletBalance((previousBalance) =>
      Math.max(0, previousBalance - safeAmount),
    );
  }

  function handleAddMoney(amount) {
    const safeAmount = Number(amount);

    if (!Number.isFinite(safeAmount) || safeAmount <= 0) {
      return;
    }

    setWalletBalance((previousBalance) => previousBalance + safeAmount);
  }

  function handlePlaceOrder(_deliveryPartnerName, options = {}) {
    if (!isPresentationInteraction(options)) {
      stopPresentationMode("manual-interaction");
    }

    if (currentScreen !== "order-confirm") {
      return;
    }

    if (orderLifecycleState.isPlacingOrder || orderLifecycleState.isOrderComplete) {
      return;
    }

    clearOrderLifecycleTimers();
    handleWalletDeduction(
      resolveWalletDeductionAmount(options?.cartTotal, confirmedCartSummary),
    );
    setOrderLifecycleState({
      isPlacingOrder: true,
      isOrderComplete: false,
      isConfettiVisible: false,
    });

    const loadingTimeoutId = window.setTimeout(() => {
      setOrderLifecycleState({
        isPlacingOrder: false,
        isOrderComplete: true,
        isConfettiVisible: true,
      });

      const confettiTimeoutId = window.setTimeout(() => {
        setOrderLifecycleState((previousState) => {
          if (!previousState.isOrderComplete || !previousState.isConfettiVisible) {
            return previousState;
          }

          return {
            ...previousState,
            isConfettiVisible: false,
          };
        });
      }, 3000);

      orderLifecycleTimeoutIdsRef.current.push(confettiTimeoutId);
    }, 1000);

    orderLifecycleTimeoutIdsRef.current.push(loadingTimeoutId);
  }

  function startPresentationMode() {
    if (!isDemoModeEnabled) {
      setToastMessage("Demo mode is disabled.");
      return;
    }

    clearPresentationTimers();
    presentationExecutedStepRef.current = -1;

    resetDownstreamFlowState();
    navigateToScreen("meal-plan", { source: "presentation" });

    setPresentationModeState({
      isActive: true,
      stepIndex: 0,
      startedAt: Date.now(),
      lastStopReason: "running",
    });
  }

  presentationActionHandlersRef.current = {
    toMealPlan,
    toPantryCheck,
    toPriceCompare,
    handleSwapDecision,
    handleConfirmCart,
    handlePlaceOrder,
  };

  const presentationCartSummary = useMemo(
    () =>
      createPresentationCartSummary({
        ingredients: mealData.ingredients,
        buyIngredientIds,
        selectedBrandByIngredientId,
        swapAcceptanceByIngredientId,
      }),
    [
      mealData.ingredients,
      buyIngredientIds,
      selectedBrandByIngredientId,
      swapAcceptanceByIngredientId,
    ],
  );

  const presentationSwapCandidateId = useMemo(() => {
    if (!Array.isArray(mealData.ingredients) || buyIngredientIds.length === 0) {
      return null;
    }

    const buyIngredientIdSet = new Set(buyIngredientIds.map((id) => String(id)));

    const swapCandidate = mealData.ingredients.find((ingredient) => {
      const ingredientId = ingredient?.id;

      if (ingredientId === undefined || ingredientId === null) {
        return false;
      }

      const key = String(ingredientId);

      if (!buyIngredientIdSet.has(key)) {
        return false;
      }

      return hasValidSwapData(ingredient?.swap);
    });

    if (!swapCandidate || swapCandidate.id === undefined || swapCandidate.id === null) {
      return null;
    }

    return String(swapCandidate.id);
  }, [buyIngredientIds, mealData.ingredients]);

  const activePresentationStepMeta = useMemo(() => {
    if (!isDemoModeEnabled) {
      return null;
    }

    if (!presentationModeState.isActive) {
      return null;
    }

    const normalizedStepIndex = Math.min(
      Math.max(presentationModeState.stepIndex, 0),
      PRESENTATION_STEP_SEQUENCE.length - 1,
    );
    const activeStep = PRESENTATION_STEP_SEQUENCE[normalizedStepIndex];

    if (!activeStep) {
      return null;
    }

    const stepLabel = PRESENTATION_STEP_TITLES[activeStep.key] ?? "Demo";

    return {
      annotation:
        PRESENTATION_STEP_ANNOTATIONS[activeStep.key] ??
        "Presentation mode is running.",
      statusLabel: `Presentation Mode Active · Step ${normalizedStepIndex + 1} of ${PRESENTATION_STEP_SEQUENCE.length}: ${stepLabel}`,
    };
  }, [
    isDemoModeEnabled,
    presentationModeState.isActive,
    presentationModeState.stepIndex,
  ]);

  useEffect(() => {
    if (!isDemoModeEnabled) {
      return;
    }

    if (presentationModeState.isActive) {
      if (!activePresentationStepMeta) {
        return;
      }

      setPresentationLiveMessage(
        `${activePresentationStepMeta.statusLabel}. ${activePresentationStepMeta.annotation}`,
      );
      return;
    }

    if (presentationModeState.lastStopReason !== "idle") {
      setPresentationLiveMessage(
        getPresentationStopMessage(presentationModeState.lastStopReason),
      );
    }
  }, [
    isDemoModeEnabled,
    activePresentationStepMeta,
    presentationModeState.isActive,
    presentationModeState.lastStopReason,
  ]);

  useEffect(() => {
    if (isDemoModeEnabled || !presentationModeState.isActive) {
      return;
    }

    stopPresentationMode("cancelled");
    setToastMessage("Demo mode is disabled.");
  }, [isDemoModeEnabled, presentationModeState.isActive, stopPresentationMode]);

  useEffect(() => {
    if (!isDemoModeEnabled) {
      return;
    }

    if (!presentationModeState.isActive) {
      return;
    }

    const stepIndex = presentationModeState.stepIndex;

    if (presentationExecutedStepRef.current === stepIndex) {
      return;
    }

    const presentationStep = PRESENTATION_STEP_SEQUENCE[stepIndex];

    if (!presentationStep) {
      stopPresentationMode("completed");
      return;
    }

    presentationExecutedStepRef.current = stepIndex;

    const actionHandlers = presentationActionHandlersRef.current;

    if (!actionHandlers) {
      setToastMessage("Presentation action unavailable. Demo stopped.");
      stopPresentationMode("handler-missing");
      return;
    }

    if (presentationStep.screen === "meal-plan") {
      actionHandlers.toMealPlan({ source: "presentation" });
    }

    if (presentationStep.screen === "pantry-check") {
      actionHandlers.toPantryCheck({ source: "presentation" });
    }

    if (presentationStep.screen === "price-compare") {
      actionHandlers.toPriceCompare({ source: "presentation" });

      if (presentationCartSummary.itemCount <= 0) {
        setToastMessage("No items to buy. Demo cancelled.");
        stopPresentationMode("no-items");
        return;
      }

      if (presentationSwapCandidateId) {
        if (typeof actionHandlers.handleSwapDecision !== "function") {
          setToastMessage("Presentation action unavailable. Demo stopped.");
          stopPresentationMode("handler-missing");
          return;
        }

        actionHandlers.handleSwapDecision(presentationSwapCandidateId, true, {
          source: "presentation",
        });
      }
    }

    if (presentationStep.screen === "order-confirm") {
      if (presentationCartSummary.itemCount <= 0) {
        setToastMessage("No items to buy. Demo cancelled.");
        stopPresentationMode("no-items");
        return;
      }

      if (typeof actionHandlers.handleConfirmCart !== "function") {
        setToastMessage("Presentation action unavailable. Demo stopped.");
        stopPresentationMode("handler-missing");
        return;
      }

      actionHandlers.handleConfirmCart(presentationCartSummary, {
        source: "presentation",
      });

      const placeOrderTimeoutId = window.setTimeout(() => {
        const latestActionHandlers = presentationActionHandlersRef.current;

        if (
          !latestActionHandlers ||
          typeof latestActionHandlers.handlePlaceOrder !== "function"
        ) {
          setToastMessage("Presentation action unavailable. Demo stopped.");
          stopPresentationMode("handler-missing");
          return;
        }

        latestActionHandlers.handlePlaceOrder(undefined, {
          source: "presentation",
        });
      }, PRESENTATION_PLACE_ORDER_DELAY_MS);

      presentationTimeoutIdsRef.current.push(placeOrderTimeoutId);
    }

    const nextStepTimeoutId = window.setTimeout(() => {
      setPresentationModeState((previousState) => {
        if (!previousState.isActive) {
          return previousState;
        }

        return {
          ...previousState,
          stepIndex: previousState.stepIndex + 1,
        };
      });
    }, presentationStep.delayMs);

    presentationTimeoutIdsRef.current.push(nextStepTimeoutId);
  }, [
    isDemoModeEnabled,
    presentationModeState.isActive,
    presentationModeState.stepIndex,
    presentationCartSummary,
    presentationSwapCandidateId,
    stopPresentationMode,
  ]);

  const appTokenStyles = {
    "--mobile-max-width": `${theme.layout.mobileMaxWidth}px`,
    "--brand-green": theme.colors.primaryGreen,
    "--nav-dark": theme.colors.darkBackground,
    "--card-bg": theme.colors.cardBackground,
    "--surface-bg": theme.colors.surfaceBackground,
    "--heading-text": theme.colors.textHeading,
  };

  const shouldHideGlobalTopBar =
    !hasOnboarded &&
    (currentScreen === "home" || currentScreen === "onboarding");

  return (
    <div className="app-shell" style={appTokenStyles}>
      <div className="mobile-frame">
        {shouldHideGlobalTopBar ? null : (
          <AppTopBar userName="Ananya" walletBalance={walletBalance} />
        )}
        <div
          className="demo-live-region"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {presentationLiveMessage}
        </div>
        {isDemoModeEnabled && presentationModeState.isActive && activePresentationStepMeta ? (
          <Motion.section
            className="demo-annotation-banner"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Demo narration"
          >
            <div className="demo-annotation-copy-wrap">
              <p className="demo-annotation-status">
                {activePresentationStepMeta.statusLabel}
              </p>
              <p className="demo-annotation-copy">
                {activePresentationStepMeta.annotation}
              </p>
            </div>

            <button
              type="button"
              className="demo-stop-button"
              onClick={cancelPresentationMode}
              aria-label="Stop presentation mode"
            >
              Stop Demo
            </button>
          </Motion.section>
        ) : null}
        <main className="app-main">
          <AnimatePresence
            initial={false}
            mode="wait"
            custom={transitionDirection}
          >
            <Motion.div
              key={currentScreen}
              className="screen-transition-wrap"
              variants={screenTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              custom={transitionDirection}
            >
              {currentScreen === "home" && !hasOnboarded ? (
                <HomeScreen
                  calorieTarget={userPreferences.calorieTarget}
                  membershipLabel="Premium"
                  onGenerateMealPlan={toOnboardingFromHome}
                  trackerCounts={homeTrackerCounts}
                  onIncrementTracker={handleTrackerIncrement}
                  onDecrementTracker={handleTrackerDecrement}
                />
              ) : currentScreen === "onboarding" && !hasOnboarded ? (
                <OnboardingFlow
                  initialPreferences={userPreferences}
                  onSubmit={handleOnboardingSubmit}
                />
              ) : currentScreen === "meal-plan" ? (
                <MealPlanScreen
                  mealData={mealData}
                  quickPickerOptions={QUICK_PICKER_OPTIONS}
                  activeQuickPick={activeQuickPick}
                  isGenerating={isGenerating}
                  isFallbackOnlyMode={IS_FALLBACK_ONLY_MODE}
                  isDemoModeEnabled={isDemoModeEnabled}
                  isPresentationModeActive={presentationModeState.isActive}
                  presentationStatusLabel={
                    activePresentationStepMeta?.statusLabel ?? ""
                  }
                  onStartPresentationMode={startPresentationMode}
                  onCancelPresentationMode={cancelPresentationMode}
                  onQuickPick={handleQuickPick}
                  onCustomGenerate={handleCustomGenerate}
                  primaryCtaLabel={primaryCtaLabel}
                  onPrimaryCtaClick={toPantryCheck}
                />
              ) : currentScreen === "pantry-check" ? (
                <PantryCheckScreen
                  mealData={mealData}
                  budget={runtimeBudget}
                  pantrySelections={pantrySelections}
                  onPantryToggle={handlePantryToggle}
                  onBack={toMealPlan}
                  onComparePrices={handleComparePrices}
                />
              ) : currentScreen === "price-compare" ? (
                <PriceCompareScreen
                  mealData={mealData}
                  budget={runtimeBudget}
                  buyIngredientIds={buyIngredientIds}
                  selectedBrandByIngredientId={selectedBrandByIngredientId}
                  swapAcceptanceByIngredientId={swapAcceptanceByIngredientId}
                  onBrandSelect={handleBrandSelection}
                  onSwapAccept={(ingredientId) =>
                    handleSwapDecision(ingredientId, true)
                  }
                  onSwapReject={(ingredientId) =>
                    handleSwapDecision(ingredientId, false)
                  }
                  onConfirmCart={handleConfirmCart}
                  onBack={toPantryCheck}
                />
              ) : currentScreen === "order-confirm" ? (
                <OrderConfirmScreen
                  mealData={mealData}
                  budget={runtimeBudget}
                  walletBalance={walletBalance}
                  confirmedCartSummary={confirmedCartSummary}
                  orderLifecycleState={orderLifecycleState}
                  onBack={toPriceCompare}
                  onBackToPlan={handleBackToPlanFromOrderConfirm}
                  onPlaceOrder={handlePlaceOrder}
                  onAddMoney={handleAddMoney}
                />
              ) : (
                <MealPlanScreen
                  mealData={mealData}
                  quickPickerOptions={QUICK_PICKER_OPTIONS}
                  activeQuickPick={activeQuickPick}
                  isGenerating={isGenerating}
                  isFallbackOnlyMode={IS_FALLBACK_ONLY_MODE}
                  isDemoModeEnabled={isDemoModeEnabled}
                  isPresentationModeActive={presentationModeState.isActive}
                  presentationStatusLabel={
                    activePresentationStepMeta?.statusLabel ?? ""
                  }
                  onStartPresentationMode={startPresentationMode}
                  onCancelPresentationMode={cancelPresentationMode}
                  onQuickPick={handleQuickPick}
                  onCustomGenerate={handleCustomGenerate}
                  primaryCtaLabel={primaryCtaLabel}
                  onPrimaryCtaClick={toPantryCheck}
                />
              )}
            </Motion.div>
          </AnimatePresence>
        </main>
        <Toast message={toastMessage} isVisible={Boolean(toastMessage)} />
        {!hasOnboarded && currentScreen === "home" ? (
          <BottomNav
            activeTab="home"
            variant="home"
            onPlansClick={toOnboardingFromHome}
          />
        ) : hasOnboarded ? (
          <BottomNav activeTab="cart" />
        ) : null}
      </div>
    </div>
  );
}

export default App;
