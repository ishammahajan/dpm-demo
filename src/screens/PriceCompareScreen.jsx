import { ArrowLeft } from "lucide-react";
import { BudgetBar } from "../components/BudgetBar";
import { PrimaryCTA } from "../components/PrimaryCTA";
import { PlatformPrice } from "../components/PlatformPrice";
import { RiaBubble } from "../components/RiaBubble";
import { SwapCard } from "../components/SwapCard";
import {
  budgetDefaults,
  defaultMonthlyBudgetLimit,
  platforms,
} from "../data/constants";
import { getReadablePlanLabel } from "../utils/planLabel";

function getIngredientMap(ingredients) {
  if (!Array.isArray(ingredients)) {
    return {};
  }

  return ingredients.reduce((ingredientMap, ingredient) => {
    const ingredientId = ingredient?.id;

    if (ingredientId === undefined || ingredientId === null) {
      return ingredientMap;
    }

    const key = String(ingredientId);

    if (Object.hasOwn(ingredientMap, key)) {
      return ingredientMap;
    }

    ingredientMap[key] = ingredient;
    return ingredientMap;
  }, {});
}

function getUniqueIngredientIds(ingredientIds) {
  if (!Array.isArray(ingredientIds)) {
    return [];
  }

  const seenIds = new Set();

  return ingredientIds.reduce((uniqueIds, ingredientId) => {
    const key = String(ingredientId);

    if (seenIds.has(key)) {
      return uniqueIds;
    }

    seenIds.add(key);
    uniqueIds.push(key);
    return uniqueIds;
  }, []);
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
  budget = {},
  buyIngredientIds = [],
  selectedPlatformsByIngredientId = {},
  swapAcceptanceByIngredientId = {},
  onPlatformSelect = () => { },
  onSwapAccept = () => { },
  onSwapReject = () => { },
  onConfirmCart = () => { },
  onBack = () => { },
}) {
  const planLabel = getReadablePlanLabel(mealData);
  const swapMessage =
    typeof mealData?.riaMessages?.swapSuggestion === "string"
      ? mealData.riaMessages.swapSuggestion
      : "";
  const budgetLimit =
    Number.isFinite(budget?.limit) && budget.limit > 0
      ? budget.limit
      : defaultMonthlyBudgetLimit;
  const budgetSpentSoFar =
    Number.isFinite(budget?.spentSoFar) && budget.spentSoFar >= 0
      ? budget.spentSoFar
      : budgetDefaults.spentSoFar;
  const budgetCurrency =
    typeof budget?.currency === "string" && budget.currency.trim().length > 0
      ? budget.currency
      : budgetDefaults.currency;
  const safeBuyIngredientIds = getUniqueIngredientIds(buyIngredientIds);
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

  const resolvedCartLineItems = buyIngredients.map(({ key, ingredient }) => {
    const isBuyItemSwapAccepted = Boolean(swapAcceptanceByIngredientId?.[key]);
    const resolvedLineItem = getResolvedLineItem(ingredient, isBuyItemSwapAccepted);
    const platformPrices =
      resolvedLineItem.prices && typeof resolvedLineItem.prices === "object"
        ? resolvedLineItem.prices
        : {};
    const selectedPlatform = selectedPlatformsByIngredientId?.[key];
    const resolvedPlatform = isValidPlatformPrice(selectedPlatform, platformPrices)
      ? selectedPlatform
      : getCheapestPlatform(platformPrices);
    const selectedPrice = platformPrices?.[resolvedPlatform];
    const safeSelectedPrice =
      Number.isFinite(selectedPrice) && selectedPrice >= 0 ? selectedPrice : 0;

    return {
      key,
      ingredient,
      resolvedLineItem,
      platformPrices,
      selectedPlatform: resolvedPlatform,
      selectedPrice: safeSelectedPrice,
      hadExplicitPlatformSelection: isValidPlatformPrice(
        selectedPlatform,
        platformPrices,
      ),
    };
  });

  const cartTotal = resolvedCartLineItems.reduce((runningTotal, lineItem) => {
    return runningTotal + lineItem.selectedPrice;
  }, 0);

  const totalSavings = resolvedCartLineItems.reduce((runningSavings, lineItem) => {
    const { resolvedLineItem } = lineItem;

    if (
      !resolvedLineItem.isSwapApplied ||
      !Number.isFinite(resolvedLineItem.savings)
    ) {
      return runningSavings;
    }

    return runningSavings + Math.max(resolvedLineItem.savings, 0);
  }, 0);

  const projectedMonthlySpend = budgetSpentSoFar + cartTotal;

  const selectedPlatformCount = resolvedCartLineItems.filter(
    (lineItem) => lineItem.hadExplicitPlatformSelection,
  ).length;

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
          limit={budgetLimit}
          currency={budgetCurrency}
          label="Projected Monthly Grocery Spend"
        />

        <div className="section-title-wrap">
          <div>
            <p className="screen-kicker">Screen 3</p>
            <h1 className="screen-title">Price Compare</h1>
            <p className="screen-note">
              {`Review live prices for ${planLabel} and choose your preferred platform for each item.`}
            </p>
          </div>
        </div>

        <p className="pantry-summary-text" aria-live="polite">
          {`${buyIngredients.length} ingredients to buy, ${selectedPlatformCount} selected platforms, Est. ${budgetCurrency}${cartTotal.toLocaleString("en-IN")}.`}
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
              currency={budgetCurrency}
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
            {resolvedCartLineItems.map((lineItem) => {
              const { key, resolvedLineItem, platformPrices, selectedPlatform } =
                lineItem;
              const ingredientName = resolvedLineItem.name || "Ingredient";
              const ingredientQty = resolvedLineItem.qty || "Qty not available";
              const cheapestPlatform = getCheapestPlatform(platformPrices);
              const selectedPrice = platformPrices?.[selectedPlatform];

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
                              {`Saved ${budgetCurrency}${resolvedLineItem.savings.toLocaleString("en-IN")}`}
                            </span>
                          </div>
                        ) : null}
                      </div>
                      <p className="price-selected-summary">
                        {`Selected ${budgetCurrency}${Number.isFinite(selectedPrice) && selectedPrice >= 0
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
                        const platformPrice = platformPrices?.[platform];

                        return (
                          <PlatformPrice
                            key={platform}
                            platform={platform}
                            price={platformPrice}
                            currency={budgetCurrency}
                            isSelected={selectedPlatform === platform}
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
            <p className="price-total-value">{`${budgetCurrency}${cartTotal.toLocaleString("en-IN")}`}</p>
          </div>
          {totalSavings > 0 ? (
            <p className="price-total-savings">
              {`Savings ${budgetCurrency}${totalSavings.toLocaleString("en-IN")}`}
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
              selectedPlatformsByIngredientId: resolvedCartLineItems.reduce(
                (platformSelections, lineItem) => {
                  platformSelections[lineItem.key] = lineItem.selectedPlatform;
                  return platformSelections;
                },
                {},
              ),
              swapAcceptanceByIngredientId: resolvedCartLineItems.reduce(
                (swapSelections, lineItem) => {
                  swapSelections[lineItem.key] = Boolean(
                    lineItem.resolvedLineItem.isSwapApplied,
                  );
                  return swapSelections;
                },
                {},
              ),
              lineItems: resolvedCartLineItems.map((lineItem) => {
                const { ingredient, platformPrices, resolvedLineItem } = lineItem;
                const ingredientSwap = ingredient?.swap;

                return {
                  ingredientId: lineItem.key,
                  ingredientName: resolvedLineItem.name || "Ingredient",
                  ingredientQty: resolvedLineItem.qty || "Qty not available",
                  originalIngredientName: ingredient?.name || "Ingredient",
                  originalIngredientQty: ingredient?.qty || "Qty not available",
                  selectedPlatform: lineItem.selectedPlatform,
                  selectedPrice: lineItem.selectedPrice,
                  platformPrices,
                  isSwapApplied: Boolean(resolvedLineItem.isSwapApplied),
                  swapSavings:
                    Number.isFinite(resolvedLineItem.savings) &&
                      resolvedLineItem.savings > 0
                      ? resolvedLineItem.savings
                      : 0,
                  swap: hasValidSwapData(ingredientSwap)
                    ? {
                      name: ingredientSwap.name,
                      qty: ingredientSwap.qty,
                      prices: ingredientSwap.prices,
                      savings:
                        Number.isFinite(ingredientSwap.savings) &&
                          ingredientSwap.savings > 0
                          ? ingredientSwap.savings
                          : 0,
                    }
                    : null,
                };
              }),
            })
          }
        />
      </div>
    </section>
  );
}
