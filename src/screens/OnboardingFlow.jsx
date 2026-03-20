import { useMemo, useState } from "react";
import { RiaBubble } from "../components/RiaBubble";

const DIETARY_OPTIONS = [
  "Vegetarian",
  "Non-Vegetarian",
  "Vegan",
  "Eggetarian",
];

const MACRO_PRIORITY_OPTIONS = [
  "High Protein",
  "Balanced",
  "Low Carb",
  "Low Fat",
];

const BUDGET_PRESET_OPTIONS = [3000, 5000, 8000, 12000];
const TOTAL_STEPS = 5;
const MIN_CALORIE_TARGET = 1200;
const MAX_CALORIE_TARGET = 3000;
const DEFAULT_CALORIE_TARGET = 1800;
const CALORIE_STEP = 50;
const MIN_DURATION_DAYS = 3;
const MAX_DURATION_DAYS = 7;
const DEFAULT_DURATION_DAYS = 5;

function clampCalorieTarget(value) {
  const parsedValue = Number.parseInt(String(value), 10);

  if (!Number.isFinite(parsedValue)) {
    return DEFAULT_CALORIE_TARGET;
  }

  return Math.min(
    MAX_CALORIE_TARGET,
    Math.max(MIN_CALORIE_TARGET, parsedValue),
  );
}

function clampDurationDays(value) {
  const parsedValue = Number.parseInt(String(value), 10);

  if (!Number.isFinite(parsedValue)) {
    return DEFAULT_DURATION_DAYS;
  }

  return Math.min(MAX_DURATION_DAYS, Math.max(MIN_DURATION_DAYS, parsedValue));
}

function parseBudgetValue(value) {
  const parsedValue = Number.parseInt(String(value), 10);

  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    return null;
  }

  return parsedValue;
}

function formatRupees(value) {
  if (!Number.isFinite(value)) {
    return "--";
  }

  return `Rs. ${value.toLocaleString("en-IN")}`;
}

export function OnboardingFlow({
  initialPreferences = {},
  onSubmit = async () => {},
}) {
  const initialDietaryPreference =
    typeof initialPreferences?.dietaryPreference === "string" &&
    initialPreferences.dietaryPreference.trim().length > 0
      ? initialPreferences.dietaryPreference.trim()
      : "";
  const initialMacroPriority =
    typeof initialPreferences?.macroPriority === "string" &&
    initialPreferences.macroPriority.trim().length > 0
      ? initialPreferences.macroPriority.trim()
      : "";
  const initialCalorieTarget = clampCalorieTarget(initialPreferences?.calorieTarget);
  const initialDurationDays = clampDurationDays(initialPreferences?.durationDays);
  const parsedInitialBudget = parseBudgetValue(initialPreferences?.monthlyBudget);
  const initialPresetBudget = BUDGET_PRESET_OPTIONS.includes(parsedInitialBudget)
    ? parsedInitialBudget
    : null;

  const [stepIndex, setStepIndex] = useState(0);
  const [dietaryPreference, setDietaryPreference] = useState(
    initialDietaryPreference,
  );
  const [calorieTarget, setCalorieTarget] = useState(initialCalorieTarget);
  const [macroPriority, setMacroPriority] = useState(initialMacroPriority);
  const [durationDays, setDurationDays] = useState(initialDurationDays);
  const [selectedBudgetPreset, setSelectedBudgetPreset] = useState(
    initialPresetBudget,
  );
  const [customBudgetValue, setCustomBudgetValue] = useState(
    initialPresetBudget === null && parsedInitialBudget !== null
      ? String(parsedInitialBudget)
      : "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const resolvedBudgetValue = useMemo(() => {
    if (Number.isFinite(selectedBudgetPreset) && selectedBudgetPreset > 0) {
      return selectedBudgetPreset;
    }

    return parseBudgetValue(customBudgetValue);
  }, [customBudgetValue, selectedBudgetPreset]);

  const isStepValid = useMemo(() => {
    if (stepIndex === 0) {
      return dietaryPreference.length > 0;
    }

    if (stepIndex === 1) {
      return (
        calorieTarget >= MIN_CALORIE_TARGET && calorieTarget <= MAX_CALORIE_TARGET
      );
    }

    if (stepIndex === 2) {
      return macroPriority.length > 0;
    }

    if (stepIndex === 3) {
      return durationDays >= MIN_DURATION_DAYS && durationDays <= MAX_DURATION_DAYS;
    }

    if (stepIndex === 4) {
      return Number.isFinite(resolvedBudgetValue) && resolvedBudgetValue > 0;
    }

    return false;
  }, [
    calorieTarget,
    dietaryPreference,
    durationDays,
    macroPriority,
    resolvedBudgetValue,
    stepIndex,
  ]);

  const primaryActionLabel = stepIndex === TOTAL_STEPS - 1 ? "Generate My Plan" : "Next";

  function handleCalorieChange(value) {
    setCalorieTarget(clampCalorieTarget(value));
  }

  function handleDurationChange(value) {
    setDurationDays(clampDurationDays(value));
  }

  function handleBudgetPresetSelect(value) {
    setSelectedBudgetPreset(value);
    setCustomBudgetValue("");
  }

  function handleCustomBudgetSelect() {
    setSelectedBudgetPreset(null);
  }

  function handleCustomBudgetInputChange(nextValue) {
    setSelectedBudgetPreset(null);
    setCustomBudgetValue(nextValue.replace(/[^0-9]/g, ""));
  }

  function goToNextStep() {
    if (!isStepValid) {
      return;
    }

    setStepIndex((previousStep) =>
      Math.min(TOTAL_STEPS - 1, previousStep + 1),
    );
  }

  async function handlePrimaryAction() {
    if (!isStepValid || isSubmitting) {
      return;
    }

    if (stepIndex < TOTAL_STEPS - 1) {
      goToNextStep();
      return;
    }

    const preferencesPayload = {
      dietaryPreference,
      calorieTarget,
      macroPriority,
      durationDays,
      monthlyBudget: resolvedBudgetValue,
    };

    setSubmitError("");
    setIsSubmitting(true);

    try {
      await onSubmit(preferencesPayload);
    } catch {
      setSubmitError("Unable to complete onboarding. Please try again.");
      setIsSubmitting(false);
    }
  }

  if (isSubmitting) {
    return (
      <section className="onboarding-flow" aria-label="Generating meal plan">
        <div className="onboarding-loading-screen">
          <div className="onboarding-loading-spinner" aria-hidden="true" />
          <RiaBubble
            className="onboarding-loading-bubble"
            title="Ria"
            message="Ria is planning your meals..."
          />
          <p className="onboarding-loading-text" aria-live="polite">
            Ria is planning your meals...
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="onboarding-flow" aria-label="Meal onboarding">
      <header className="onboarding-progress-header">
        <p className="onboarding-progress-copy">Step {stepIndex + 1} of {TOTAL_STEPS}</p>
        <div className="onboarding-progress-dots" aria-hidden="true">
          {Array.from({ length: TOTAL_STEPS }).map((_, dotIndex) => (
            <span
              key={dotIndex}
              className={[
                "onboarding-progress-dot",
                dotIndex === stepIndex ? "is-current" : "",
                dotIndex < stepIndex ? "is-complete" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            />
          ))}
        </div>
      </header>

      <article className="onboarding-step-card">
        {stepIndex === 0 ? (
          <>
            <h2 className="onboarding-step-title">Dietary Preference</h2>
            <p className="onboarding-step-note">Pick one to tailor your weekly plan.</p>
            <div className="onboarding-chip-grid" role="radiogroup" aria-label="Dietary preference options">
              {DIETARY_OPTIONS.map((option) => {
                const isSelected = dietaryPreference === option;

                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={[
                      "onboarding-chip",
                      isSelected ? "is-selected" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => setDietaryPreference(option)}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </>
        ) : null}

        {stepIndex === 1 ? (
          <>
            <h2 className="onboarding-step-title">Calorie Target</h2>
            <p className="onboarding-step-note">Set your daily calorie goal.</p>
            <p className="onboarding-value-display">{calorieTarget} kcal</p>
            <div className="onboarding-stepper-row" aria-label="Calorie stepper controls">
              <button
                type="button"
                className="onboarding-stepper-btn"
                onClick={() => handleCalorieChange(calorieTarget - CALORIE_STEP)}
                aria-label="Decrease calorie target"
              >
                -
              </button>
              <button
                type="button"
                className="onboarding-stepper-btn"
                onClick={() => handleCalorieChange(calorieTarget + CALORIE_STEP)}
                aria-label="Increase calorie target"
              >
                +
              </button>
            </div>
            <input
              type="range"
              className="onboarding-slider"
              min={MIN_CALORIE_TARGET}
              max={MAX_CALORIE_TARGET}
              step={CALORIE_STEP}
              value={calorieTarget}
              onChange={(event) => handleCalorieChange(event.target.value)}
              aria-label="Calorie target"
            />
            <div className="onboarding-slider-scale" aria-hidden="true">
              <span>{MIN_CALORIE_TARGET}</span>
              <span>{MAX_CALORIE_TARGET}</span>
            </div>
          </>
        ) : null}

        {stepIndex === 2 ? (
          <>
            <h2 className="onboarding-step-title">Macro Priority</h2>
            <p className="onboarding-step-note">Choose your nutrition focus.</p>
            <div className="onboarding-chip-grid" role="radiogroup" aria-label="Macro priority options">
              {MACRO_PRIORITY_OPTIONS.map((option) => {
                const isSelected = macroPriority === option;

                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={[
                      "onboarding-chip",
                      isSelected ? "is-selected" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => setMacroPriority(option)}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </>
        ) : null}

        {stepIndex === 3 ? (
          <>
            <h2 className="onboarding-step-title">Plan Duration</h2>
            <p className="onboarding-step-note">Choose your plan window.</p>
            <p className="onboarding-value-display">{durationDays} days</p>
            <input
              type="range"
              className="onboarding-slider"
              min={MIN_DURATION_DAYS}
              max={MAX_DURATION_DAYS}
              step="1"
              value={durationDays}
              onChange={(event) => handleDurationChange(event.target.value)}
              aria-label="Plan duration in days"
            />
            <div className="onboarding-slider-scale" aria-hidden="true">
              <span>{MIN_DURATION_DAYS} days</span>
              <span>{MAX_DURATION_DAYS} days</span>
            </div>
          </>
        ) : null}

        {stepIndex === 4 ? (
          <>
            <h2 className="onboarding-step-title">Monthly Grocery Budget</h2>
            <p className="onboarding-step-note">Choose a preset or enter a custom amount.</p>
            <div className="onboarding-chip-grid" role="radiogroup" aria-label="Monthly budget options">
              {BUDGET_PRESET_OPTIONS.map((budget) => {
                const isSelected = selectedBudgetPreset === budget;

                return (
                  <button
                    key={budget}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={[
                      "onboarding-chip",
                      isSelected ? "is-selected" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => handleBudgetPresetSelect(budget)}
                  >
                    {formatRupees(budget)}
                  </button>
                );
              })}
              <button
                type="button"
                role="radio"
                aria-checked={selectedBudgetPreset === null}
                className={[
                  "onboarding-chip",
                  selectedBudgetPreset === null ? "is-selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={handleCustomBudgetSelect}
              >
                Custom
              </button>
            </div>

            <label className="onboarding-custom-budget-wrap" htmlFor="custom-budget-input">
              <span className="onboarding-custom-budget-label">Custom budget (INR)</span>
              <input
                id="custom-budget-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                className="onboarding-custom-budget-input"
                value={customBudgetValue}
                onChange={(event) =>
                  handleCustomBudgetInputChange(event.target.value)
                }
                placeholder="Enter monthly budget"
                aria-label="Custom monthly budget"
              />
            </label>
          </>
        ) : null}

        {submitError ? (
          <p className="onboarding-submit-error" role="alert">
            {submitError}
          </p>
        ) : null}
      </article>

      <div className="onboarding-action-row">
        <button
          type="button"
          className="onboarding-primary-button"
          onClick={handlePrimaryAction}
          disabled={!isStepValid || isSubmitting}
        >
          {primaryActionLabel}
        </button>
      </div>
    </section>
  );
}
