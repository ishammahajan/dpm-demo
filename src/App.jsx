import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion as Motion } from "motion/react";
import { OPENROUTER_API_KEY } from "./api/config";
import { generateMealPlan } from "./api/generateMeal";
import { AppTopBar } from "./components/AppTopBar";
import { BottomNav } from "./components/BottomNav";
import { PrimaryCTA } from "./components/PrimaryCTA";
import { Toast } from "./components/Toast";
import { platforms, userBudget } from "./data/constants";
import { fallbackMealData } from "./data/fallbackMeal";
import { MealPlanScreen } from "./screens/MealPlanScreen";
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

const IS_FALLBACK_ONLY_MODE = OPENROUTER_API_KEY.trim().length === 0;
const FALLBACK_MODE_MESSAGE =
  "Fallback demo mode active. Add VITE_OPENROUTER_KEY to regenerate plans.";
const GENERATION_FAILURE_MESSAGE = "Couldn't generate - using current plan";
const SCREEN_ORDER = {
  "meal-plan": 0,
  "pantry-check": 1,
  "price-compare": 2,
  "order-confirm": 3,
};
const INITIAL_ORDER_LIFECYCLE_STATE = {
  isPlacingOrder: false,
  isOrderComplete: false,
  isConfettiVisible: false,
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

function createIngredientPricesById(ingredients) {
  if (!Array.isArray(ingredients)) {
    return {};
  }

  return ingredients.reduce((pricesById, ingredient) => {
    const ingredientId = ingredient?.id;

    if (ingredientId === undefined || ingredientId === null) {
      return pricesById;
    }

    const key = String(ingredientId);
    const prices = ingredient?.prices;

    pricesById[key] = prices && typeof prices === "object" ? prices : {};
    return pricesById;
  }, {});
}

function getCheapestPlatform(prices) {
  const defaultPlatform = platforms[0] ?? "blinkit";

  const cheapestPlatform = platforms.reduce(
    (currentCheapestPlatform, platform) => {
      const currentPrice = prices?.[platform];

      if (!Number.isFinite(currentPrice) || currentPrice < 0) {
        return currentCheapestPlatform;
      }

      if (
        currentCheapestPlatform === null ||
        currentPrice < currentCheapestPlatform.price
      ) {
        return { platform, price: currentPrice };
      }

      return currentCheapestPlatform;
    },
    null,
  );

  return cheapestPlatform?.platform ?? defaultPlatform;
}

function isValidPlatformSelection(platform, prices) {
  if (typeof platform !== "string") {
    return false;
  }

  const selectedPrice = prices?.[platform];
  return Number.isFinite(selectedPrice) && selectedPrice >= 0;
}

function hasValidSwapData(swap) {
  if (!swap || typeof swap !== "object") {
    return false;
  }

  return Boolean(swap.prices && typeof swap.prices === "object");
}

function normalizePlatformPrices(prices) {
  if (!prices || typeof prices !== "object") {
    return {};
  }

  return platforms.reduce((normalizedPrices, platform) => {
    const price = prices?.[platform];

    if (Number.isFinite(price) && price >= 0) {
      normalizedPrices[platform] = price;
    }

    return normalizedPrices;
  }, {});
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
    const normalizedPlatformPrices = normalizePlatformPrices(
      lineItem?.platformPrices,
    );
    const selectedPlatform = isValidPlatformSelection(
      lineItem?.selectedPlatform,
      normalizedPlatformPrices,
    )
      ? lineItem.selectedPlatform
      : getCheapestPlatform(normalizedPlatformPrices);
    const selectedPrice = normalizedPlatformPrices?.[selectedPlatform];
    const safeSelectedPrice =
      Number.isFinite(selectedPrice) && selectedPrice >= 0 ? selectedPrice : 0;
    const swapSavings =
      Number.isFinite(lineItem?.swapSavings) && lineItem.swapSavings > 0
        ? lineItem.swapSavings
        : 0;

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
      selectedPlatform,
      selectedPrice: safeSelectedPrice,
      platformPrices: normalizedPlatformPrices,
      isSwapApplied: Boolean(lineItem?.isSwapApplied),
      swapSavings,
      swap: hasValidSwapData(lineItem?.swap)
        ? {
            name: lineItem.swap.name,
            qty: lineItem.swap.qty,
            prices: normalizePlatformPrices(lineItem.swap.prices),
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

function App() {
  const [mealData, setMealData] = useState(() => fallbackMealData);
  const [currentScreen, setCurrentScreen] = useState("meal-plan");
  const [transitionDirection, setTransitionDirection] = useState(1);
  const [pantrySelections, setPantrySelections] = useState(() =>
    createPantrySelections(fallbackMealData.ingredients),
  );
  const [selectedPlatformsByIngredientId, setSelectedPlatformsByIngredientId] =
    useState({});
  const [swapAcceptanceByIngredientId, setSwapAcceptanceByIngredientId] =
    useState({});
  const [confirmedCartSummary, setConfirmedCartSummary] = useState(null);
  const [orderLifecycleState, setOrderLifecycleState] = useState(() => ({
    ...INITIAL_ORDER_LIFECYCLE_STATE,
  }));
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeQuickPick, setActiveQuickPick] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const latestRequestRef = useRef(0);

  const ingredientPricesById = useMemo(
    () => createIngredientPricesById(mealData.ingredients),
    [mealData.ingredients],
  );

  const buyIngredientIds = useMemo(
    () => deriveBuyIngredientIds(mealData.ingredients, pantrySelections),
    [mealData.ingredients, pantrySelections],
  );

  useEffect(() => {
    setPantrySelections(createPantrySelections(mealData.ingredients));
    setSelectedPlatformsByIngredientId({});
    setSwapAcceptanceByIngredientId({});
    setConfirmedCartSummary(null);
    setOrderLifecycleState({ ...INITIAL_ORDER_LIFECYCLE_STATE });
  }, [mealData.ingredients]);

  useEffect(() => {
    setSelectedPlatformsByIngredientId((previousSelections) => {
      const nextSelections = {};

      buyIngredientIds.forEach((ingredientId) => {
        const previousPlatform = previousSelections[ingredientId];
        const prices = ingredientPricesById[ingredientId];

        nextSelections[ingredientId] = isValidPlatformSelection(
          previousPlatform,
          prices,
        )
          ? previousPlatform
          : getCheapestPlatform(prices);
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
  }, [buyIngredientIds, ingredientPricesById]);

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

  async function handleQuickPick(label) {
    setActiveQuickPick(label);

    if (IS_FALLBACK_ONLY_MODE) {
      setToastMessage(FALLBACK_MODE_MESSAGE);
      return;
    }

    const requestId = latestRequestRef.current + 1;
    latestRequestRef.current = requestId;
    setIsGenerating(true);

    try {
      const result = await generateMealPlan(label);

      if (requestId !== latestRequestRef.current) {
        return;
      }

      if (result.success && result.data) {
        setMealData(result.data);
      } else {
        setToastMessage(GENERATION_FAILURE_MESSAGE);
      }
    } finally {
      if (requestId === latestRequestRef.current) {
        setIsGenerating(false);
      }
    }
  }

  function navigateToScreen(nextScreen) {
    const currentOrder = SCREEN_ORDER[currentScreen] ?? 0;
    const nextOrder = SCREEN_ORDER[nextScreen] ?? currentOrder;
    const nextDirection = nextOrder > currentOrder ? 1 : -1;

    setTransitionDirection(nextDirection);
    setCurrentScreen(nextScreen);
  }

  function toPantryCheck() {
    navigateToScreen("pantry-check");
  }

  function toPriceCompare() {
    navigateToScreen("price-compare");
  }

  function toMealPlan() {
    navigateToScreen("meal-plan");
  }

  function toOrderConfirm() {
    navigateToScreen("order-confirm");
  }

  function handlePantryToggle(ingredientId, isInPantry) {
    if (ingredientId === undefined || ingredientId === null) {
      return;
    }

    const key = String(ingredientId);

    setPantrySelections((previousSelections) => ({
      ...previousSelections,
      [key]: Boolean(isInPantry),
    }));
  }

  function handleComparePrices() {
    toPriceCompare();
  }

  function handlePlatformSelection(ingredientId, platform) {
    if (ingredientId === undefined || ingredientId === null) {
      return;
    }

    const key = String(ingredientId);
    const prices = ingredientPricesById[key];

    if (!isValidPlatformSelection(platform, prices)) {
      return;
    }

    setSelectedPlatformsByIngredientId((previousSelections) => ({
      ...previousSelections,
      [key]: platform,
    }));
  }

  function handleSwapDecision(ingredientId, isAccepted) {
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

    const cheapestSwapPlatform = getCheapestPlatform(swap.prices);

    setSelectedPlatformsByIngredientId((previousSelections) => ({
      ...previousSelections,
      [key]: cheapestSwapPlatform,
    }));
  }

  function handleConfirmCart(summary) {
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

    const selectedPlatformSnapshot = normalizedLineItems.reduce(
      (platformSelections, lineItem) => {
        platformSelections[lineItem.ingredientId] = lineItem.selectedPlatform;
        return platformSelections;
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
          selectedPlatform: lineItem.selectedPlatform,
          selectedPrice: lineItem.selectedPrice,
        };
        return swapSelections;
      },
      {},
    );

    const platformSelectionStats = normalizedLineItems.reduce(
      (selectionStats, lineItem) => {
        const selectedPlatform = lineItem.selectedPlatform;

        if (!selectedPlatform) {
          return selectionStats;
        }

        const previousStats = selectionStats[selectedPlatform] ?? {
          itemCount: 0,
          totalPrice: 0,
        };

        selectionStats[selectedPlatform] = {
          itemCount: previousStats.itemCount + 1,
          totalPrice: previousStats.totalPrice + lineItem.selectedPrice,
        };

        return selectionStats;
      },
      {},
    );

    setConfirmedCartSummary({
      cartTotal: safeCartTotal,
      totalSavings: safeSavings,
      itemCount: safeItemCount,
      lineItems: normalizedLineItems,
      selectedPlatformsByIngredientId: selectedPlatformSnapshot,
      resolvedSwapByIngredientId: resolvedSwapSnapshot,
      platformSelectionStats,
      confirmedAt: Date.now(),
    });

    setOrderLifecycleState({ ...INITIAL_ORDER_LIFECYCLE_STATE });

    toOrderConfirm();
  }

  const orderLifecycleLabel = orderLifecycleState.isPlacingOrder
    ? "Placing order"
    : orderLifecycleState.isOrderComplete
      ? "Order completed"
      : "Awaiting place-order action";

  const appTokenStyles = {
    "--mobile-max-width": `${theme.layout.mobileMaxWidth}px`,
    "--brand-green": theme.colors.primaryGreen,
    "--nav-dark": theme.colors.darkBackground,
    "--card-bg": theme.colors.cardBackground,
    "--surface-bg": theme.colors.surfaceBackground,
    "--heading-text": theme.colors.textHeading,
  };

  return (
    <div className="app-shell" style={appTokenStyles}>
      <div className="mobile-frame">
        <AppTopBar userName="Ananya" />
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
              {currentScreen === "meal-plan" ? (
                <MealPlanScreen
                  mealData={mealData}
                  quickPickerOptions={QUICK_PICKER_OPTIONS}
                  activeQuickPick={activeQuickPick}
                  isGenerating={isGenerating}
                  isFallbackOnlyMode={IS_FALLBACK_ONLY_MODE}
                  onQuickPick={handleQuickPick}
                  onPrimaryCtaClick={toPantryCheck}
                />
              ) : currentScreen === "pantry-check" ? (
                <PantryCheckScreen
                  mealData={mealData}
                  pantrySelections={pantrySelections}
                  onPantryToggle={handlePantryToggle}
                  onBack={toMealPlan}
                  onComparePrices={handleComparePrices}
                />
              ) : currentScreen === "price-compare" ? (
                <PriceCompareScreen
                  mealData={mealData}
                  buyIngredientIds={buyIngredientIds}
                  selectedPlatformsByIngredientId={
                    selectedPlatformsByIngredientId
                  }
                  swapAcceptanceByIngredientId={swapAcceptanceByIngredientId}
                  onPlatformSelect={handlePlatformSelection}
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
                <section className="meal-screen cart-confirm-placeholder-screen">
                  <div className="meal-screen-content">
                    <div className="pantry-header-row">
                      <button
                        type="button"
                        className="pantry-back-button"
                        onClick={toPriceCompare}
                      >
                        Back
                      </button>
                    </div>

                    <div className="section-title-wrap">
                      <div>
                        <p className="screen-kicker">Screen 4</p>
                        <h1 className="screen-title">Order Confirmation</h1>
                        <p className="screen-note">
                          Your confirmed cart has been captured with platform
                          and swap selections for final checkout rendering.
                        </p>
                      </div>
                    </div>

                    <div className="cart-placeholder-card" aria-live="polite">
                      <p className="cart-placeholder-label">
                        Current Cart Total
                      </p>
                      <p className="cart-placeholder-value">
                        {userBudget.currency}
                        {Number.isFinite(confirmedCartSummary?.cartTotal)
                          ? confirmedCartSummary.cartTotal.toLocaleString(
                              "en-IN",
                            )
                          : "0"}
                      </p>
                      {Number.isFinite(confirmedCartSummary?.totalSavings) &&
                      confirmedCartSummary.totalSavings > 0 ? (
                        <p className="cart-placeholder-savings">
                          Savings captured: {userBudget.currency}
                          {confirmedCartSummary.totalSavings.toLocaleString(
                            "en-IN",
                          )}
                        </p>
                      ) : null}
                      {Number.isFinite(confirmedCartSummary?.itemCount) ? (
                        <p className="cart-placeholder-items">
                          {confirmedCartSummary.itemCount} items in current cart
                          selection.
                        </p>
                      ) : null}
                      <p className="cart-placeholder-items">
                        Order lifecycle state: {orderLifecycleLabel}
                      </p>
                    </div>
                  </div>

                  <div className="sticky-cta-wrap">
                    <PrimaryCTA
                      label="Back to Price Compare"
                      onClick={toPriceCompare}
                    />
                  </div>
                </section>
              ) : (
                <MealPlanScreen
                  mealData={mealData}
                  quickPickerOptions={QUICK_PICKER_OPTIONS}
                  activeQuickPick={activeQuickPick}
                  isGenerating={isGenerating}
                  isFallbackOnlyMode={IS_FALLBACK_ONLY_MODE}
                  onQuickPick={handleQuickPick}
                  onPrimaryCtaClick={toPantryCheck}
                />
              )}
            </Motion.div>
          </AnimatePresence>
        </main>
        <Toast message={toastMessage} isVisible={Boolean(toastMessage)} />
        <BottomNav activeTab="cart" />
      </div>
    </div>
  );
}

export default App;
