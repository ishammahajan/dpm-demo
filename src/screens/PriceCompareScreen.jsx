import { ArrowLeft } from "lucide-react";
import { BrandOption } from "../components/BrandOption";
import { BudgetBar } from "../components/BudgetBar";
import { PrimaryCTA } from "../components/PrimaryCTA";
import { RiaBubble } from "../components/RiaBubble";
import { SwapCard } from "../components/SwapCard";
import {
  budgetDefaults,
  deliveryPartner,
  defaultMonthlyBudgetLimit,
  estimatedDelivery,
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

function normalizeBrands(brands) {
  if (!Array.isArray(brands)) {
    return [];
  }

  return brands.reduce((normalizedBrands, brand) => {
    if (!brand || typeof brand !== "object") {
      return normalizedBrands;
    }

    const name =
      typeof brand?.name === "string" && brand.name.trim().length > 0
        ? brand.name.trim()
        : "";
    const qty =
      typeof brand?.qty === "string" && brand.qty.trim().length > 0
        ? brand.qty.trim()
        : "";
    const price = brand?.price;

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

function getCheapestBrandIndex(brands) {
  if (!Array.isArray(brands) || brands.length === 0) {
    return 0;
  }

  const cheapestBrand = brands.reduce((currentCheapest, brand, index) => {
    const brandPrice = brand?.price;

    if (!Number.isFinite(brandPrice) || brandPrice < 0) {
      return currentCheapest;
    }

    if (!currentCheapest || brandPrice < currentCheapest.price) {
      return {
        index,
        price: brandPrice,
      };
    }

    return currentCheapest;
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

  return normalizeBrands(swap.brands).length > 0;
}

function getResolvedLineItem(ingredient, isSwapAccepted) {
  const swap = ingredient?.swap;
  const canApplySwap = isSwapAccepted && hasValidSwapData(swap);
  const resolvedBrands = normalizeBrands(
    canApplySwap ? swap?.brands : ingredient?.brands,
  );

  return {
    name: canApplySwap ? swap.name : ingredient?.name,
    qty: canApplySwap ? swap.qty : ingredient?.qty,
    brands: resolvedBrands,
    isSwapApplied: canApplySwap,
    savings: canApplySwap && Number.isFinite(swap?.savings) ? swap.savings : 0,
  };
}

export function PriceCompareScreen({
  mealData = {},
  budget = {},
  buyIngredientIds = [],
  selectedBrandByIngredientId = {},
  swapAcceptanceByIngredientId = {},
  onBrandSelect = () => {},
  onSwapAccept = () => {},
  onSwapReject = () => {},
  onConfirmCart = () => {},
  onBack = () => {},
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
    const { brands } = resolvedLineItem;
    const selectedBrandIndex = selectedBrandByIngredientId?.[key];
    const resolvedSelectedBrandIndex = isValidBrandSelection(
      selectedBrandIndex,
      brands,
    )
      ? selectedBrandIndex
      : getCheapestBrandIndex(brands);
    const selectedBrand = brands?.[resolvedSelectedBrandIndex];
    const selectedPrice = selectedBrand?.price;
    const safeSelectedPrice =
      Number.isFinite(selectedPrice) && selectedPrice >= 0 ? selectedPrice : 0;

    return {
      key,
      ingredient,
      resolvedLineItem,
      brands,
      selectedBrandIndex: resolvedSelectedBrandIndex,
      selectedBrandName: selectedBrand?.name ?? "Brand",
      selectedPrice: safeSelectedPrice,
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
          spent={budgetSpentSoFar}
          limit={budgetLimit}
          currency={budgetCurrency}
          label="Projected Monthly Grocery Spend"
        />

        <div className="section-title-wrap">
          <div>
            <p className="screen-kicker">Screen 3</p>
            <h1 className="screen-title">Swiggy Instamart</h1>
            <p className="screen-note">
              {`Compare brand options for ${planLabel} and pick what fits your budget.`}
            </p>
            <div className="price-ingredient-swap-meta">
              <span className="price-swap-applied-pill">{deliveryPartner.name}</span>
              <span className="price-swap-saved-pill">{`Delivery ${estimatedDelivery}`}</span>
            </div>
          </div>
        </div>

        <p className="pantry-summary-text" aria-live="polite">
          {`${buyIngredients.length} ingredients to buy, Est. ${budgetCurrency}${cartTotal.toLocaleString("en-IN")}.`}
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
              const {
                key,
                resolvedLineItem,
                brands,
                selectedBrandIndex,
                selectedBrandName,
              } = lineItem;
              const ingredientName = resolvedLineItem.name || "Ingredient";
              const ingredientQty = resolvedLineItem.qty || "Qty not available";
              const cheapestBrandIndex = getCheapestBrandIndex(brands);
              const selectedPrice = brands?.[selectedBrandIndex]?.price;
              const safeSelectedPrice =
                Number.isFinite(selectedPrice) && selectedPrice >= 0
                  ? selectedPrice
                  : 0;
              const hasMultipleBrands = brands.length > 1;
              const singleBrand = brands[0];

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
                        {`Selected ${selectedBrandName} · ${budgetCurrency}${safeSelectedPrice.toLocaleString("en-IN")}`}
                      </p>
                    </div>

                    {hasMultipleBrands ? (
                      <div
                        className="brand-option-grid"
                        style={{ display: "grid", gap: "8px" }}
                        role="group"
                        aria-label={`${ingredientName} brands`}
                      >
                        {brands.map((brand, brandIndex) => {
                          return (
                            <BrandOption
                              key={`${key}-brand-${brand.name}-${brand.qty}`}
                              brandName={brand.name}
                              brandQty={brand.qty}
                              price={brand.price}
                              currency={budgetCurrency}
                              isSelected={selectedBrandIndex === brandIndex}
                              isCheapest={cheapestBrandIndex === brandIndex}
                              onSelect={() => onBrandSelect(key, brandIndex)}
                            />
                          );
                        })}
                      </div>
                    ) : (
                      <div
                        className="brand-option-single"
                        style={{
                          width: "100%",
                          borderRadius: "12px",
                          border: "1px solid #2db544",
                          background: "#ebf8ee",
                          color: "#334155",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          textAlign: "left",
                          padding: "9px 10px",
                        }}
                        aria-label={`${ingredientName} available brand`}
                      >
                        <span style={{ display: "grid", gap: "4px" }}>
                          <span
                            style={{
                              fontSize: "12px",
                              fontWeight: 700,
                              color: "#111827",
                            }}
                          >
                            {singleBrand?.name ?? "Brand"}
                          </span>
                          {singleBrand?.qty ? (
                            <span className="brand-option-qty">{singleBrand.qty}</span>
                          ) : null}
                          <span style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
                            <span
                              style={{
                                borderRadius: "var(--pill-radius)",
                                border: "1px solid #2db544",
                                fontSize: "10px",
                                fontWeight: 700,
                                color: "#166534",
                                background: "#ebf8ee",
                                padding: "2px 7px",
                              }}
                            >
                              Only Option
                            </span>
                          </span>
                        </span>
                        <span
                          style={{
                            marginLeft: "auto",
                            fontFamily: "var(--font-heading)",
                            fontSize: "14px",
                            color: "#0f172a",
                          }}
                        >
                          {`${budgetCurrency}${safeSelectedPrice.toLocaleString("en-IN")}`}
                        </span>
                      </div>
                    )}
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
              selectedBrandByIngredientId: resolvedCartLineItems.reduce(
                (brandSelections, lineItem) => {
                  brandSelections[lineItem.key] = lineItem.selectedBrandIndex;
                  return brandSelections;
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
                const { ingredient, brands, resolvedLineItem } = lineItem;
                const ingredientSwap = ingredient?.swap;

                return {
                  ingredientId: lineItem.key,
                  ingredientName: resolvedLineItem.name || "Ingredient",
                  ingredientQty: resolvedLineItem.qty || "Qty not available",
                  originalIngredientName: ingredient?.name || "Ingredient",
                  originalIngredientQty: ingredient?.qty || "Qty not available",
                  selectedBrandIndex: lineItem.selectedBrandIndex,
                  selectedBrandName: lineItem.selectedBrandName,
                  selectedPrice: lineItem.selectedPrice,
                  brands,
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
                      brands: normalizeBrands(ingredientSwap.brands),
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
