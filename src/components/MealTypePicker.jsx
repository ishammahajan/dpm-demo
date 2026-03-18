export function MealTypePicker({
  options,
  activeOption,
  onSelect,
  isGenerating = false,
}) {
  return (
    <div className="quick-picker-row" aria-label="Meal type quick picker">
      {options.map((option) => {
        const isActive = option === activeOption

        return (
          <button
            key={option}
            type="button"
            className={`quick-picker-pill${isActive ? ' is-active' : ''}`}
            onClick={() => onSelect(option)}
            aria-pressed={isActive}
            aria-label={`Generate ${option} meal plan`}
            data-generating={isGenerating && isActive ? 'true' : undefined}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}