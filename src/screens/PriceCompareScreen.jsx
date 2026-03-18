import { ArrowLeft } from "lucide-react";
import { BudgetBar } from "../components/BudgetBar";
import { PrimaryCTA } from "../components/PrimaryCTA";
import { PlatformPrice } from "../components/PlatformPrice";
import { RiaBubble } from "../components/RiaBubble";
import { SwapCard } from "../components/SwapCard";
import { platforms, userBudget } from "../data/constants";

function getIngredientMap(ingredients) {
  if (!Array.isArray(ingredients)) {
    return {};
  }

  return ingredients.reduce((ingredientMap, ingredient) => {
    const ingredientId = ingredient?.id;

    if (ingredientId === undefined || ingredientId === null) {
      return ingredientMap;
    }

    ingredientMap[String(ingredientId)] = ingredient;
    return ingredientMap;
  }, {});
}

function getCheapestPlatform(prices) {
  const defaultPlatform = platforms[0] ?? "blinkit";

  const cheapestPlatform = platforms.reduce((currentCheapest, platform) => {
    const platformPrice = prices?.[platform];

    if (!Number.isFinite(platformPrice) || platformPrice < 0) {
      return currentCheapest;
    }

    if (!currentCheapest || platformPrice < currentCheapest.price) {
      return { platform, price: platformPrice };
    }

    return currentCheapest;
  }, null);

  return cheapestPlatform?.platform ?? defaultPlatform;
}

function isValidPlatformPrice(platform, prices) {
  if (typeof platform !== "string") {
    return false;
  }

  const platformPrice = prices?.[platform];
  return Number.isFinite(platformPrice) && platformPrice >= 0;
}

function hasValidSwapData(swap) {
  return Boolean(
    swap &&
    typeof swap === "object" &&
    swap.prices &&
    typeof swap.prices === "object",
  );
}

function getResolvedLineItem(ingredient, isSwapAccepted) {
  const swap = ingredient?.swap;
  const canApplySwap = isSwapAccepted && hasValidSwapData(swap);

  return {
    name: canApplySwap ? swap.name : ingredient?.name,
    qty: canApplySwap ? swap.qty : ingredient?.qty,
    prices: canApplySwap ? swap.prices : ingredient?.prices,
    isSwapApplied: canApplySwap,
    savings: canApplySwap && Number.isFinite(swap?.savings) ? swap.savings : 0,
  };
}

export function PriceCompareScreen({
  mealData = {},
  buyIngredientIds = [],
  selectedPlatformsByIngredientId = {},
  swapAcceptanceByIngredientId = {},
  onPlatformSelect = () => {},
  onSwapAccept = () => {},
  onSwapReject = () => {},
  onConfirmCart = () => {},
  onBack = () => {},
}) {
  const mealName = mealData?.meal?.name || "your meal";
  const swapMessage =
    typeof mealData?.riaMessages?.swapSuggestion === "string"
      ? mealData.riaMessages.swapSuggestion
      : "";
  const safeBuyIngredientIds = Array.isArray(buyIngredientIds)
    ? buyIngredientIds
    : [];
  const ingredients = Array.isArray(mealData?.ingredients)
    ? mealData.ingredients
    : [];
  const ingredientMap = getIngredientMap(ingredients);
  const buyIngredients = safeBuyIngredientIds
    .map((ingredientId) => {
      const key = String(ingredientId);
      const ingredient = ingredientMap[key];

      if (!ingredient) {
        return null;
      }

      return {
        key,
        ingredient,
      };
    })
    .filter(Boolean);

  const swapCandidate = buyIngredients.find(({ ingredient }) =>
    hasValidSwapData(ingredient?.swap),
  );
  const swapCandidateId = swapCandidate?.key;
  const isSwapAccepted = swapCandidateId
    ? Boolean(swapAcceptanceByIngredientId?.[swapCandidateId])
    : false;

  const cartTotal = buyIngredients.reduce((runningTotal, buyItem) => {
    const isBuyItemSwapAccepted = Boolean(
      swapAcceptanceByIngredientId?.[buyItem.key],
    );
    const resolvedLineItem = getResolvedLineItem(
      buyItem.ingredient,
      isBuyItemSwapAccepted,
    );
    const prices = resolvedLineItem.prices;
    const selectedPlatform = selectedPlatformsByIngredientId?.[buyItem.key];
    const resolvedPlatform = isValidPlatformPrice(selectedPlatform, prices)
      ? selectedPlatform
      : getCheapestPlatform(prices);
    const selectedPrice = prices?.[resolvedPlatform];

    if (!Number.isFinite(selectedPrice) || selectedPrice < 0) {
      return runningTotal;
    }

    return runningTotal + selectedPrice;
  }, 0);

  const totalSavings = buyIngredients.reduce((runningSavings, buyItem) => {
    const isBuyItemSwapAccepted = Boolean(
      swapAcceptanceByIngredientId?.[buyItem.key],
    );
    const resolvedLineItem = getResolvedLineItem(
      buyItem.ingredient,
      isBuyItemSwapAccepted,
    );

    if (
      !resolvedLineItem.isSwapApplied ||
      !Number.isFinite(resolvedLineItem.savings)
    ) {
      return runningSavings;
    }

    return runningSavings + Math.max(resolvedLineItem.savings, 0);
  }, 0);

  const projectedMonthlySpend = userBudget.spentSoFar + cartTotal;

  const selectedPlatformCount = buyIngredients.filter(({ key, ingredient }) => {
    const isBuyItemSwapAccepted = Boolean(swapAcceptanceByIngredientId?.[key]);
    const resolvedLineItem = getResolvedLineItem(
      ingredient,
      isBuyItemSwapAccepted,
    );
    const selectedPlatform = selectedPlatformsByIngredientId?.[key];
    return isValidPlatformPrice(selectedPlatform, resolvedLineItem.prices);
  }).length;

  return (
    <section className="meal-screen price-compare-screen">
      <div className="meal-screen-content">
        <div className="pantry-header-row">
          <button type="button" className="pantry-back-button" onClick={onBack}>
            <ArrowLeft size={15} aria-hidden="true" />
            Back
          </button>
        </div>

        <BudgetBar
          className="price-compare-budget"
          spent={projectedMonthlySpend}
          limit={userBudget.monthlyLimit}
          currency={userBudget.currency}
          label="Projected Monthly Grocery Spend"
        />

        <div className="section-title-wrap">
          <div>
            <p className="screen-kicker">Screen 3</p>
            <h1 className="screen-title">Price Compare</h1>
            <p className="screen-note">
              {`Review live prices for ${mealName} and choose your preferred platform for each item.`}
            </p>
          </div>
        </div>

        <p className="pantry-summary-text" aria-live="polite">
          {`${buyIngredients.length} ingredients to buy, ${selectedPlatformCount} selected platforms, Est. ${userBudget.currency}${cartTotal.toLocaleString("en-IN")}.`}
        </p>

        {swapCandidate ? (
          <div className="swap-suggestion-wrap">
            {swapMessage ? (
              <RiaBubble
                message={swapMessage}
                className="price-swap-ria-bubble"
              />
            ) : null}
            <SwapCard
              ingredientName={swapCandidate.ingredient?.name}
              ingredientQty={swapCandidate.ingredient?.qty}
              swap={swapCandidate.ingredient?.swap}
              currency={userBudget.currency}
              isAccepted={isSwapAccepted}
              onAccept={() => onSwapAccept(swapCandidateId)}
              onReject={() => onSwapReject(swapCandidateId)}
            />
          </div>
        ) : null}

        {buyIngredients.length === 0 ? (
          <p className="pantry-empty-state">
            No items to buy right now. Go back to pantry check and mark at least
            one ingredient as need-to-buy.
          </p>
        ) : (
          <ul
            className="price-compare-list"
            aria-label="Price comparison by ingredient"
          >
            {buyIngredients.map(({ key, ingredient }) => {
              const isBuyItemSwapAccepted = Boolean(
                swapAcceptanceByIngredientId?.[key],
              );
              const resolvedLineItem = getResolvedLineItem(
                ingredient,
                isBuyItemSwapAccepted,
              );
              const ingredientName = resolvedLineItem.name || "Ingredient";
              const ingredientQty = resolvedLineItem.qty || "Qty not available";
              const prices = resolvedLineItem.prices;
              const cheapestPlatform = getCheapestPlatform(prices);
              const selectedPlatform = selectedPlatformsByIngredientId?.[key];
              const resolvedPlatform = isValidPlatformPrice(
                selectedPlatform,
                prices,
              )
                ? selectedPlatform
                : cheapestPlatform;
              const selectedPrice = prices?.[resolvedPlatform];

              return (
                <li key={key} className="price-compare-list-item">
                  <article className="price-ingredient-card">
                    <div className="price-ingredient-header">
                      <div>
                        <h2 className="price-ingredient-name">
                          {ingredientName}
                        </h2>
                        <p className="price-ingredient-qty">{ingredientQty}</p>
                        {resolvedLineItem.isSwapApplied ? (
                          <div className="price-ingredient-swap-meta">
                            <span className="price-swap-applied-pill">
                              Swap Applied
                            </span>
                            <span className="price-swap-saved-pill">
                              {`Saved ${userBudget.currency}${resolvedLineItem.savings.toLocaleString("en-IN")}`}
                            </span>
                          </div>
                        ) : null}
                      </div>
                      <p className="price-selected-summary">
                        {`Selected ${userBudget.currency}${
                          Number.isFinite(selectedPrice) && selectedPrice >= 0
                            ? selectedPrice.toLocaleString("en-IN")
                            : "0"
                        }`}
                      </p>
                    </div>

                    <div
                      className="platform-price-grid"
                      role="group"
                      aria-label={`${ingredientName} platforms`}
                    >
                      {platforms.map((platform) => {
                        const platformPrice = prices?.[platform];

                        return (
                          <PlatformPrice
                            key={platform}
                            platform={platform}
                            price={platformPrice}
                            currency={userBudget.currency}
                            isSelected={resolvedPlatform === platform}
                            isCheapest={cheapestPlatform === platform}
                            onSelect={(nextPlatform) =>
                              onPlatformSelect(key, nextPlatform)
                            }
                          />
                        );
                      })}
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="sticky-cta-wrap price-compare-footer">
        <div className="price-total-card" aria-live="polite">
          <div className="price-total-main-row">
            <p className="price-total-label">Current Cart Total</p>
            <p className="price-total-value">{`${userBudget.currency}${cartTotal.toLocaleString("en-IN")}`}</p>
          </div>
          {totalSavings > 0 ? (
            <p className="price-total-savings">
              {`Savings ${userBudget.currency}${totalSavings.toLocaleString("en-IN")}`}
            </p>
          ) : null}
        </div>
        <PrimaryCTA
          label="Confirm Cart"
          disabled={buyIngredients.length === 0}
          onClick={() =>
            onConfirmCart({
              cartTotal,
              totalSavings,
              itemCount: buyIngredients.length,
            })
          }
        />
      </div>
    </section>
  );
}
