function getSafeMealName(meal) {
  if (!meal || typeof meal !== "object") {
    return "";
  }

  const mealName = meal.name;

  if (typeof mealName !== "string") {
    return "";
  }

  const normalizedName = mealName.trim();
  return normalizedName.length > 0 ? normalizedName : "";
}

export function getReadablePlanLabel(mealData) {
  const safeDays = Array.isArray(mealData?.days) ? mealData.days : [];

  if (safeDays.length > 1) {
    return `${safeDays.length}-day meal plan`;
  }

  if (safeDays.length === 1) {
    const dayMealName = getSafeMealName(safeDays[0]?.meal);

    if (dayMealName) {
      return dayMealName;
    }

    return "your 1-day meal plan";
  }

  const topLevelMealName = getSafeMealName(mealData?.meal);

  if (topLevelMealName) {
    return topLevelMealName;
  }

  return "meal plan";
}
