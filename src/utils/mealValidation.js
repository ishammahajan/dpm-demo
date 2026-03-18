import { platforms } from "../data/constants";

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasPlatformPrices(prices) {
  if (!isObject(prices)) {
    return false;
  }

  return platforms.every(
    (platform) => Number.isFinite(prices[platform]) && prices[platform] >= 0,
  );
}

function isValidSwap(swap) {
  if (swap === null) {
    return true;
  }

  return (
    isObject(swap) &&
    typeof swap.name === "string" &&
    typeof swap.qty === "string" &&
    typeof swap.reason === "string" &&
    hasPlatformPrices(swap.prices) &&
    Number.isFinite(swap.savings)
  );
}

function hasValidRiaMessages(riaMessages) {
  return (
    isObject(riaMessages) &&
    typeof riaMessages.pantryCheck === "string" &&
    typeof riaMessages.swapSuggestion === "string" &&
    typeof riaMessages.orderConfirmation === "string"
  );
}

export function hasMinimumMealStructure(payload) {
  if (!isObject(payload)) {
    return false;
  }

  if (!isObject(payload.meal) || typeof payload.meal.name !== "string") {
    return false;
  }

  if (!Array.isArray(payload.ingredients) || payload.ingredients.length === 0) {
    return false;
  }

  const hasInvalidIngredient = payload.ingredients.some((ingredient) => {
    return (
      !isObject(ingredient) ||
      typeof ingredient.name !== "string" ||
      typeof ingredient.qty !== "string" ||
      typeof ingredient.inPantry !== "boolean" ||
      !hasPlatformPrices(ingredient.prices) ||
      !isValidSwap(ingredient.swap ?? null)
    );
  });

  if (hasInvalidIngredient) {
    return false;
  }

  return hasValidRiaMessages(payload.riaMessages);
}
