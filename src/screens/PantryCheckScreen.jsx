import { ArrowLeft } from "lucide-react";
import { motion as Motion } from "motion/react";
import { BudgetBar } from "../components/BudgetBar";
import { IngredientCard } from "../components/IngredientCard";
import { PrimaryCTA } from "../components/PrimaryCTA";
import { RiaBubble } from "../components/RiaBubble";
import {
  budgetDefaults,
  defaultMonthlyBudgetLimit,
  platforms,
} from "../data/constants";
import { getReadablePlanLabel } from "../utils/planLabel";

function getCheapestPrice(prices) {
  const cheapestPrice = platforms.reduce((lowestPrice, platform) => {
    const currentPrice = prices?.[platform];

    if (!Number.isFinite(currentPrice) || currentPrice < 0) {
      return lowestPrice;
    }

    if (lowestPrice === null || currentPrice < lowestPrice) {
      return currentPrice;
    }

    return lowestPrice;
  }, null);

  return cheapestPrice ?? 0;
}

function getUniqueIngredients(ingredients) {
  if (!Array.isArray(ingredients)) {
    return [];
  }

  const seenIngredientKeys = new Set();

  return ingredients.reduce((uniqueIngredients, ingredient) => {
    const ingredientId = ingredient?.id;
    const ingredientName =
      typeof ingredient?.name === "string"
        ? ingredient.name.trim().toLowerCase()
        : "";
    const dedupeKey =
      ingredientId === undefined || ingredientId === null
        ? `name:${ingredientName}`
        : `id:${String(ingredientId)}`;

    if (seenIngredientKeys.has(dedupeKey)) {
      return uniqueIngredients;
    }

    seenIngredientKeys.add(dedupeKey);
    uniqueIngredients.push(ingredient);
    return uniqueIngredients;
  }, []);
}

export function PantryCheckScreen({
  mealData = {},
  budget = {},
  pantrySelections = {},
  onPantryToggle = () => { },
  onBack = () => { },
  onComparePrices = () => { },
}) {
  const ingredients = getUniqueIngredients(mealData?.ingredients);
  const planLabel = getReadablePlanLabel(mealData);
  const pantryMessage =
    typeof mealData?.riaMessages?.pantryCheck === "string"
      ? mealData.riaMessages.pantryCheck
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

  function getPantrySelection(ingredient) {
    const ingredientId = ingredient?.id;
    const key = String(ingredientId);

    if (Object.hasOwn(pantrySelections, key)) {
      return Boolean(pantrySelections[key]);
    }

    return Boolean(ingredient?.inPantry);
  }

  const ingredientsToBuy = ingredients.filter(
    (ingredient) => !getPantrySelection(ingredient),
  );
  const estimatedBuyTotal = ingredientsToBuy.reduce(
    (runningTotal, ingredient) =>
      runningTotal + getCheapestPrice(ingredient?.prices),
    0,
  );
  const projectedMonthlySpend = budgetSpentSoFar + estimatedBuyTotal;

  return (
    <section className="meal-screen pantry-screen">
      <div className="meal-screen-content">
        <div className="pantry-header-row">
          <button type="button" className="pantry-back-button" onClick={onBack}>
            <ArrowLeft size={15} aria-hidden="true" />
            Back
          </button>
        </div>

        <BudgetBar
          spent={projectedMonthlySpend}
          limit={budgetLimit}
          currency={budgetCurrency}
          label="Projected Monthly Grocery Spend"
        />

        <div className="section-title-wrap">
          <div>
            <p className="screen-kicker">Screen 2</p>
            <h1 className="screen-title">Pantry Check</h1>
            <p className="screen-note">
              {`Review ingredients for ${planLabel} and mark what you already have.`}
            </p>
          </div>
        </div>

        <p className="pantry-summary-text" aria-live="polite">
          {`${ingredientsToBuy.length} ingredients to buy - Est. ${budgetCurrency}${estimatedBuyTotal.toLocaleString("en-IN")}.`}
        </p>

        {pantryMessage ? (
          <Motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.24,
              ease: [0.22, 1, 0.36, 1],
              delay: 0.08,
            }}
          >
            <RiaBubble message={pantryMessage} className="pantry-ria-bubble" />
          </Motion.div>
        ) : null}

        {ingredients.length === 0 ? (
          <p className="pantry-empty-state">
            No ingredients found for this plan. Go back and generate another
            plan.
          </p>
        ) : (
          <ul className="pantry-ingredient-list" aria-label="Meal ingredients">
            {ingredients.map((ingredient, index) => {
              const ingredientId = ingredient?.id;
              const ingredientName = ingredient?.name || "Ingredient";
              const ingredientQty = ingredient?.qty || "Qty not available";
              const canToggle =
                ingredientId !== undefined && ingredientId !== null;
              const isInPantry = getPantrySelection(ingredient);

              return (
                <li
                  key={ingredientId ?? `${ingredientName}-${index}`}
                  className="pantry-ingredient-list-item"
                >
                  <IngredientCard
                    name={ingredientName}
                    qty={ingredientQty}
                    isInPantry={isInPantry}
                    onChange={(nextValue) =>
                      onPantryToggle(ingredientId, nextValue)
                    }
                    disabled={!canToggle}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="sticky-cta-wrap">
        <PrimaryCTA label="Compare Prices" onClick={onComparePrices} />
      </div>
    </section>
  );
}
