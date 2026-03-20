export function MealTypePicker({
  options = [],
  activeOption = "",
  onSelect = () => {},
  onAddCustom = () => {},
  isCustomInputOpen = false,
  customInputControlsId = undefined,
  isGenerating = false,
  className = "",
}) {
  const mergedClassName = ["quick-picker-row", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={mergedClassName} aria-label="Meal type quick picker">
      {options.map((option) => {
        const isActive = option === activeOption;

        return (
          <button
            key={option}
            type="button"
            className={`quick-picker-pill${isActive ? " is-active" : ""}`}
            onClick={() => onSelect(option)}
            aria-pressed={isActive}
            aria-label={`Generate ${option} meal plan`}
            data-generating={isGenerating && isActive ? "true" : undefined}
          >
            {option}
          </button>
        );
      })}

      <button
        type="button"
        className={`quick-picker-plus-chip${
          isCustomInputOpen ? " is-active" : ""
        }`}
        onClick={onAddCustom}
        aria-label="Add custom meal preference"
        aria-expanded={isCustomInputOpen}
        aria-controls={customInputControlsId}
        disabled={isGenerating}
      >
        +
      </button>
    </div>
  );
}
