const MIN_PLAN_DAYS = 3;
const MAX_PLAN_DAYS = 7;

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeName(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function hasValidBrands(brands) {
  if (!Array.isArray(brands) || brands.length === 0) {
    return false;
  }

  return brands.every(
    (brand) =>
      isObject(brand) &&
      typeof brand.name === "string" &&
      typeof brand.qty === "string" &&
      Number.isFinite(brand.price) &&
      brand.price >= 0,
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
    hasValidBrands(swap.brands) &&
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

function hasValidMeal(meal) {
  return (
    isObject(meal) &&
    isNonEmptyString(meal.name) &&
    isNonEmptyString(meal.mealType) &&
    isNonEmptyString(meal.time) &&
    Number.isFinite(meal.calories) &&
    Number.isFinite(meal.protein) &&
    Number.isFinite(meal.carbs) &&
    Number.isFinite(meal.fat) &&
    isNonEmptyString(meal.prepTime) &&
    Array.isArray(meal.tags) &&
    meal.tags.length > 0 &&
    meal.tags.every(isNonEmptyString)
  );
}

function hasValidDays(days) {
  if (!Array.isArray(days)) {
    return false;
  }

  if (days.length < MIN_PLAN_DAYS || days.length > MAX_PLAN_DAYS) {
    return false;
  }

  const seenDayNumbers = new Set();
  const seenMealNames = new Set();

  for (const dayEntry of days) {
    if (
      !isObject(dayEntry) ||
      !Number.isInteger(dayEntry.day) ||
      dayEntry.day < 1 ||
      !hasValidMeal(dayEntry.meal)
    ) {
      return false;
    }

    if (seenDayNumbers.has(dayEntry.day)) {
      return false;
    }

    seenDayNumbers.add(dayEntry.day);

    const normalizedMealName = normalizeName(dayEntry.meal.name);

    if (!normalizedMealName || seenMealNames.has(normalizedMealName)) {
      return false;
    }

    seenMealNames.add(normalizedMealName);
  }

  for (let expectedDay = 1; expectedDay <= days.length; expectedDay += 1) {
    if (!seenDayNumbers.has(expectedDay)) {
      return false;
    }
  }

  return true;
}

function hasDuplicateIngredientNames(ingredients) {
  const seenIngredientNames = new Set();

  for (const ingredient of ingredients) {
    const normalizedName = normalizeName(ingredient?.name);

    if (!normalizedName || seenIngredientNames.has(normalizedName)) {
      return true;
    }

    seenIngredientNames.add(normalizedName);
  }

  return false;
}

export function hasMinimumMealStructure(payload) {
  if (!isObject(payload)) {
    return false;
  }

  if (!hasValidDays(payload.days)) {
    return false;
  }

  if (!Array.isArray(payload.ingredients) || payload.ingredients.length === 0) {
    return false;
  }

  const hasInvalidIngredient = payload.ingredients.some((ingredient) => {
    return (
      !isObject(ingredient) ||
      !isNonEmptyString(ingredient.name) ||
      !isNonEmptyString(ingredient.qty) ||
      typeof ingredient.inPantry !== "boolean" ||
      !hasValidBrands(ingredient.brands) ||
      !isValidSwap(ingredient.swap ?? null)
    );
  });

  if (hasInvalidIngredient || hasDuplicateIngredientNames(payload.ingredients)) {
    return false;
  }

  return hasValidRiaMessages(payload.riaMessages);
}
