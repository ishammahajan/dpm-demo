import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { IngredientPreview } from "../components/IngredientPreview";
import { MealCard } from "../components/MealCard";
import { MealTypePicker } from "../components/MealTypePicker";
import { PrimaryCTA } from "../components/PrimaryCTA";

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
  const [customPreference, setCustomPreference] = useState("");

  const safeDayCount = useMemo(() => {
    const parsedDayCount = Number.parseInt(String(selectedDayCount), 10);

    if (!Number.isFinite(parsedDayCount)) {
      return 3;
    }

    return Math.min(7, Math.max(3, parsedDayCount));
  }, [selectedDayCount]);

  const trimmedCustomPreference = customPreference.trim();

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
                : "Pick a style to regenerate this meal plan instantly."}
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
          isGenerating={isGenerating}
        />

        <section className="meal-generation-controls" aria-label="Plan controls">
          <div className="meal-day-stepper-row">
            <p className="meal-day-stepper-label">Plan days</p>
            <div className="meal-day-stepper-controls">
              <button
                type="button"
                className="quick-picker-pill"
                onClick={() =>
                  onDayCountChange(safeDayCount - 1, {
                    source: "day-stepper",
                    commit: true,
                  })
                }
                disabled={isGenerating || safeDayCount <= 3}
                aria-label="Decrease day count"
              >
                -
              </button>
              <p className="meal-day-stepper-value" aria-live="polite">
                {safeDayCount} days
              </p>
              <button
                type="button"
                className="quick-picker-pill"
                onClick={() =>
                  onDayCountChange(safeDayCount + 1, {
                    source: "day-stepper",
                    commit: true,
                  })
                }
                disabled={isGenerating || safeDayCount >= 7}
                aria-label="Increase day count"
              >
                +
              </button>
            </div>
          </div>

          <div className="meal-custom-generate-row">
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
            <button
              type="button"
              className="quick-picker-pill"
              onClick={handleCustomGenerate}
              disabled={isGenerating || trimmedCustomPreference.length === 0}
            >
              Generate
            </button>
          </div>
        </section>

        <MealCard meal={mealData.meal} isGenerating={isGenerating} />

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
