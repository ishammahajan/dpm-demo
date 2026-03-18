import { useState } from "react";

const COLLAPSED_COUNT = 3;

export function IngredientPreview({ ingredients = [] }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const items = Array.isArray(ingredients) ? ingredients : [];
  const pantryCount = items.filter((item) => item.inPantry).length;

  const visibleItems = isExpanded ? items : items.slice(0, COLLAPSED_COUNT);
  const hasMoreItems = items.length > COLLAPSED_COUNT;

  return (
    <section className="ingredient-panel" aria-label="Ingredient preview">
      <div className="ingredient-header-row">
        <p className="ingredient-title">Ingredient Preview</p>
        <p className="ingredient-count">{items.length} total</p>
      </div>

      <p className="ingredient-summary">
        {pantryCount} in pantry, {Math.max(items.length - pantryCount, 0)} to
        buy
      </p>

      {items.length === 0 ? (
        <p className="ingredient-empty">No ingredients available yet.</p>
      ) : (
        <ul className="ingredient-list">
          {visibleItems.map((ingredient, index) => (
            <li
              key={`${ingredient.id || index}-${ingredient.name || "ingredient"}`}
              className="ingredient-row"
            >
              <div>
                <p className="ingredient-name">
                  {ingredient.name || "Ingredient"}
                </p>
                <p className="ingredient-meta">
                  {ingredient.qty || "Qty not set"}
                </p>
              </div>
              <span
                className={`ingredient-status${
                  ingredient.inPantry ? " is-pantry" : " is-buy"
                }`}
              >
                {ingredient.inPantry ? "In pantry" : "Need to buy"}
              </span>
            </li>
          ))}
        </ul>
      )}

      {hasMoreItems ? (
        <button
          type="button"
          className="ingredient-toggle"
          onClick={() => setIsExpanded((previous) => !previous)}
        >
          {isExpanded
            ? "Show fewer ingredients"
            : `Show all ${items.length} ingredients`}
        </button>
      ) : null}
    </section>
  );
}
