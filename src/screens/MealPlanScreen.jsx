import { useMemo, useState } from "react";
import {
  ChevronDown,
  Drumstick,
  Flame,
  Search,
  Sparkles,
  Waves,
  Wheat,
} from "lucide-react";
import { IngredientPreview } from "../components/IngredientPreview";
import { MealTypePicker } from "../components/MealTypePicker";
import { PrimaryCTA } from "../components/PrimaryCTA";

const MIN_PLANNING_DAYS = 3;
const MAX_PLANNING_DAYS = 7;
const CUSTOM_PREFERENCE_INPUT_ID = "meal-custom-preference-input";

function clampDayCount(dayCount) {
  const parsedDayCount = Number.parseInt(String(dayCount), 10);

  if (!Number.isFinite(parsedDayCount)) {
    return MIN_PLANNING_DAYS;
  }

  return Math.min(MAX_PLANNING_DAYS, Math.max(MIN_PLANNING_DAYS, parsedDayCount));
}

function formatMacroValue(value, unit) {
  if (!Number.isFinite(value)) {
    return `-- ${unit}`;
  }

  return `${value} ${unit}`;
}

function getDayLabel(dayEntry, index) {
  if (typeof dayEntry?.day === "string" && dayEntry.day.trim().length > 0) {
    return dayEntry.day;
  }

  if (Number.isInteger(dayEntry?.day) && dayEntry.day > 0) {
    return `Day ${dayEntry.day}`;
  }

  return `Day ${index + 1}`;
}

function formatDayIngredient(ingredient, index) {
  if (typeof ingredient === "string" && ingredient.trim().length > 0) {
    return ingredient.trim();
  }

  if (!ingredient || typeof ingredient !== "object") {
    return "";
  }

  const name =
    typeof ingredient.name === "string" ? ingredient.name.trim() : "";
  const qty = typeof ingredient.qty === "string" ? ingredient.qty.trim() : "";

  if (name && qty) {
    return `${name} - ${qty}`;
  }

  if (name) {
    return name;
  }

  if (qty) {
    return `Ingredient ${index + 1} - ${qty}`;
  }

  return "";
}

export function MealPlanScreen({
  mealData = {},
  quickPickerOptions = [],
  activeQuickPick = "",
  isGenerating = false,
  isFallbackOnlyMode = false,
  isDemoModeEnabled = true,
  selectedDayCount = 3,
  primaryCtaLabel = "Get Ingredients",
  isPresentationModeActive = false,
  presentationStatusLabel = "",
  onStartPresentationMode = () => { },
  onCancelPresentationMode = () => { },
  onQuickPick = () => { },
  onDayCountChange = () => { },
  onCustomGenerate = () => { },
  onPrimaryCtaClick = () => { },
}) {
  const safeIngredients = Array.isArray(mealData.ingredients)
    ? mealData.ingredients
    : [];

  const safeDays = useMemo(() => {
    if (Array.isArray(mealData.days) && mealData.days.length > 0) {
      return mealData.days;
    }

    if (mealData?.meal && typeof mealData.meal === "object") {
      return [{ day: 1, meal: mealData.meal }];
    }

    return [];
  }, [mealData.days, mealData.meal]);

  const [expandedDayCardKey, setExpandedDayCardKey] = useState("");
  const [isCustomInputOpen, setIsCustomInputOpen] = useState(false);
  const [customPreference, setCustomPreference] = useState("");

  const safeDayCount = useMemo(() => {
    return clampDayCount(selectedDayCount);
  }, [selectedDayCount]);

  const trimmedCustomPreference = customPreference.trim();

  const validDayCardKeys = useMemo(() => {
    return safeDays.map((dayEntry, index) => {
      const mealName =
        typeof dayEntry?.meal?.name === "string"
          ? dayEntry.meal.name.trim().toLowerCase()
          : "meal-unavailable";

      return `${dayEntry?.day ?? index}-${index}-${mealName}`;
    });
  }, [safeDays]);

  const safeExpandedDayCardKey = validDayCardKeys.includes(expandedDayCardKey)
    ? expandedDayCardKey
    : "";

  function handleCustomInputToggle() {
    setIsCustomInputOpen((previousValue) => !previousValue);
  }

  function handleDayCardToggle(dayKey) {
    setExpandedDayCardKey((previousDayKey) =>
      previousDayKey === dayKey ? "" : dayKey,
    );
  }

  function handleDaySliderChange(event) {
    onDayCountChange(clampDayCount(event.target.value), {
      source: "day-slider",
    });
  }

  function handleDaySliderCommit(event) {
    onDayCountChange(clampDayCount(event.target.value), {
      source: "day-slider",
      commit: true,
    });
  }

  function handleDaySliderKeyUp(event) {
    if (
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight" &&
      event.key !== "ArrowUp" &&
      event.key !== "ArrowDown" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }

    handleDaySliderCommit(event);
  }

  function handleCustomGenerate() {
    if (!trimmedCustomPreference) {
      return;
    }

    onCustomGenerate(trimmedCustomPreference, { source: "custom-preference" });
  }

  function handleCustomGenerateKeyDown(event) {
    if (event.key !== "Enter") {
      return;
    }

    event.preventDefault();
    handleCustomGenerate();
  }

  return (
    <section className="meal-screen">
      <div className="meal-screen-content">
        <div className="section-title-wrap">
          <div>
            <p className="screen-kicker">Screen 1</p>
            <h1 className="screen-title">Today&apos;s Meal Plan</h1>
            <p className="screen-note">
              {isFallbackOnlyMode
                ? "Fallback mode is active. Add your API key to regenerate plans."
                : "Pick a style, tune plan days, and expand each day for details."}
            </p>
          </div>

          <span className="title-badge">
            <Sparkles size={14} />
            Live Plan
          </span>
        </div>

        <MealTypePicker
          options={quickPickerOptions}
          activeOption={activeQuickPick}
          onSelect={onQuickPick}
          onAddCustom={handleCustomInputToggle}
          isCustomInputOpen={isCustomInputOpen}
          customInputControlsId={CUSTOM_PREFERENCE_INPUT_ID}
          isGenerating={isGenerating}
        />

        {isCustomInputOpen ? (
          <div
            className="meal-custom-generate-row"
            id={CUSTOM_PREFERENCE_INPUT_ID}
            aria-label="Custom preference generator"
          >
            <div className="meal-custom-input-shell">
              <Search size={14} aria-hidden="true" />
              <input
                type="text"
                className="meal-custom-generate-input"
                value={customPreference}
                onChange={(event) => setCustomPreference(event.target.value)}
                onKeyDown={handleCustomGenerateKeyDown}
                placeholder="Custom preference"
                aria-label="Custom meal preference"
                disabled={isGenerating}
              />
            </div>
            <button
              type="button"
              className="quick-picker-pill meal-custom-generate-button"
              onClick={handleCustomGenerate}
              disabled={isGenerating || trimmedCustomPreference.length === 0}
            >
              Generate
            </button>
          </div>
        ) : null}

        <section className="meal-generation-controls" aria-label="Plan controls">
          <div className="meal-day-slider-wrap">
            <div className="meal-day-slider-copy">
              <p className="meal-day-slider-label">Duration</p>
              <p className="meal-day-slider-value" aria-live="polite">
                Plan for {safeDayCount} days
              </p>
            </div>
            <input
              type="range"
              id="meal-day-range"
              className="meal-day-slider"
              min={MIN_PLANNING_DAYS}
              max={MAX_PLANNING_DAYS}
              step="1"
              value={safeDayCount}
              onChange={handleDaySliderChange}
              onPointerUp={handleDaySliderCommit}
              onKeyUp={handleDaySliderKeyUp}
              aria-label="Select meal plan day count"
              disabled={isGenerating}
            />
            <div className="meal-day-slider-scale" aria-hidden="true">
              <span>{MIN_PLANNING_DAYS}</span>
              <span>{MAX_PLANNING_DAYS}</span>
            </div>
          </div>
        </section>

        <section className="meal-day-overview" aria-label="Daily meal overview">
          <div className="meal-day-overview-head">
            <h2 className="meal-day-overview-title">Daily Overview</h2>
            <p className="meal-day-overview-count">{safeDays.length} cards</p>
          </div>

          {safeDays.length === 0 ? (
            <p className="meal-day-empty">No day-wise meal details available yet.</p>
          ) : (
            <div className="meal-day-cards-scroll">
              {safeDays.map((dayEntry, index) => {
                const meal = dayEntry?.meal && typeof dayEntry.meal === "object"
                  ? dayEntry.meal
                  : {};
                const dayLabel = getDayLabel(dayEntry, index);
                const mealName =
                  typeof meal.name === "string" && meal.name.trim().length > 0
                    ? meal.name
                    : "Meal unavailable";
                const dayKey = `${dayEntry?.day ?? index}-${index}-${mealName
                  .trim()
                  .toLowerCase()}`;
                const detailsId = `meal-day-card-details-${index}`;
                const calorieLabel = formatMacroValue(meal.calories, "kcal");
                const isExpanded = safeExpandedDayCardKey === dayKey;
                const dayIngredients = Array.isArray(meal.ingredients)
                  ? meal.ingredients
                    .map((ingredient, ingredientIndex) =>
                      formatDayIngredient(ingredient, ingredientIndex),
                    )
                    .filter(Boolean)
                  : [];
                const macroStats = [
                  {
                    icon: Flame,
                    label: "Calories",
                    value: calorieLabel,
                  },
                  {
                    icon: Drumstick,
                    label: "Protein",
                    value: formatMacroValue(meal.protein, "g"),
                  },
                  {
                    icon: Wheat,
                    label: "Carbs",
                    value: formatMacroValue(meal.carbs, "g"),
                  },
                  {
                    icon: Waves,
                    label: "Fat",
                    value: formatMacroValue(meal.fat, "g"),
                  },
                ];

                return (
                  <article
                    key={dayKey}
                    className={`meal-day-card${isExpanded ? " is-expanded" : ""}`}
                  >
                    <button
                      type="button"
                      className="meal-day-card-trigger"
                      onClick={() => handleDayCardToggle(dayKey)}
                      aria-expanded={isExpanded}
                      aria-controls={detailsId}
                      disabled={isGenerating}
                    >
                      <div className="meal-day-card-main">
                        <p className="meal-day-card-title">{dayLabel}</p>
                        <p className="meal-day-card-meal">{mealName}</p>
                      </div>

                      <div className="meal-day-card-meta">
                        <p className="meal-day-card-calories">{calorieLabel}</p>
                        <span className="meal-day-card-chevron" aria-hidden="true">
                          <ChevronDown size={15} />
                        </span>
                      </div>
                    </button>

                    {isExpanded ? (
                      <div className="meal-day-card-details" id={detailsId}>
                        <ul className="meal-day-macro-grid" aria-label={`${dayLabel} macros`}>
                          {macroStats.map((macro) => {
                            const MacroIcon = macro.icon;

                            return (
                              <li key={macro.label} className="meal-day-macro-item">
                                <p className="meal-day-macro-label">
                                  <MacroIcon size={13} aria-hidden="true" />
                                  {macro.label}
                                </p>
                                <p className="meal-day-macro-value">{macro.value}</p>
                              </li>
                            );
                          })}
                        </ul>

                        <p className="meal-day-ingredient-title">Ingredients</p>

                        {dayIngredients.length > 0 ? (
                          <ul className="meal-day-ingredient-list">
                            {dayIngredients.map((ingredientText, ingredientIndex) => (
                              <li key={`${ingredientText}-${ingredientIndex}`}>
                                {ingredientText}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="meal-day-ingredient-fallback">
                            Ingredient details are unavailable for this day. Use the
                            aggregated ingredient preview below.
                          </p>
                        )}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <IngredientPreview ingredients={safeIngredients} />
      </div>

      <div className="sticky-cta-wrap">
        {isDemoModeEnabled ? (
          <div className="meal-demo-control-wrap">
            <button
              type="button"
              className="demo-secondary-cta"
              onClick={
                isPresentationModeActive
                  ? onCancelPresentationMode
                  : onStartPresentationMode
              }
              disabled={isGenerating}
            >
              {isPresentationModeActive ? "Stop Demo" : "Start Demo"}
            </button>
            <p className="demo-secondary-note">
              {isPresentationModeActive && presentationStatusLabel
                ? presentationStatusLabel
                : "Runs a guided walkthrough without regenerating your meal plan."}
            </p>
          </div>
        ) : null}
        <PrimaryCTA label={primaryCtaLabel} onClick={onPrimaryCtaClick} />
      </div>
    </section>
  );
}
