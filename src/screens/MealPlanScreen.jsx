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
  isPresentationModeActive = false,
  presentationStatusLabel = "",
  onStartPresentationMode = () => { },
  onCancelPresentationMode = () => { },
  onQuickPick = () => { },
  onPrimaryCtaClick = () => { },
}) {
  const safeIngredients = Array.isArray(mealData.ingredients)
    ? mealData.ingredients
    : [];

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
        <PrimaryCTA label="Get Ingredients" onClick={onPrimaryCtaClick} />
      </div>
    </section>
  );
}
