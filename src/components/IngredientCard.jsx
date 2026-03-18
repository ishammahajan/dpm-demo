export function IngredientCard({
  name = "Ingredient",
  qty = "",
  isInPantry = false,
  onChange = () => {},
  disabled = false,
}) {
  const cardClassName = [
    "pantry-ingredient-card",
    disabled ? "is-disabled" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={cardClassName}>
      <div className="pantry-ingredient-info">
        <p className="pantry-ingredient-name">{name}</p>
        <p className="pantry-ingredient-qty">{qty}</p>
      </div>

      <div
        className="pantry-toggle-control"
        role="group"
        aria-label={`Pantry status for ${name}`}
      >
        <button
          type="button"
          className={[
            "pantry-toggle-option",
            "is-have",
            isInPantry ? "is-active" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-pressed={isInPantry}
          onClick={() => onChange(true)}
          disabled={disabled}
        >
          Have it
        </button>

        <button
          type="button"
          className={[
            "pantry-toggle-option",
            "is-need",
            !isInPantry ? "is-active" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-pressed={!isInPantry}
          onClick={() => onChange(false)}
          disabled={disabled}
        >
          Need to buy
        </button>
      </div>
    </article>
  );
}
