import {
  Clock3,
  Drumstick,
  Flame,
  LoaderCircle,
  Wheat,
  Waves,
} from "lucide-react";

function formatMacro(value, unit) {
  if (!Number.isFinite(value)) {
    return `-- ${unit}`;
  }

  return `${value} ${unit}`;
}

function MacroStat({ icon, label, value }) {
  const MacroIcon = icon;

  return (
    <li className="macro-item">
      <p className="macro-label">
        <MacroIcon size={14} aria-hidden="true" />
        {label}
      </p>
      <p className="macro-value">{value}</p>
    </li>
  );
}

export function MealCard({ meal, isGenerating = false }) {
  const mealTags = Array.isArray(meal?.tags) ? meal.tags : [];
  const macroStats = [
    {
      icon: Flame,
      label: "Calories",
      value: formatMacro(meal?.calories, "kcal"),
    },
    {
      icon: Drumstick,
      label: "Protein",
      value: formatMacro(meal?.protein, "g"),
    },
    { icon: Wheat, label: "Carbs", value: formatMacro(meal?.carbs, "g") },
    { icon: Waves, label: "Fat", value: formatMacro(meal?.fat, "g") },
  ];

  return (
    <article
      className={`meal-card${isGenerating ? " is-generating" : ""}`}
      aria-label="Meal plan card"
      aria-busy={isGenerating}
    >
      <div className="meal-card-content">
        <div className="meal-meta-row">
          <span className="meal-type-chip">{meal?.mealType || "Meal"}</span>

          <span className="meal-time-chip">
            <Clock3 size={13} aria-hidden="true" />
            {meal?.time || "--"}
          </span>

          <span className="meal-time-chip">Prep {meal?.prepTime || "--"}</span>
        </div>

        <h2 className="meal-name">{meal?.name || "Meal unavailable"}</h2>

        {mealTags.length > 0 ? (
          <div className="tag-row">
            {mealTags.map((tag) => (
              <span key={tag} className="meal-tag">
                {tag}
              </span>
            ))}
          </div>
        ) : null}

        <ul className="macro-grid">
          {macroStats.map((macro) => (
            <MacroStat
              key={macro.label}
              icon={macro.icon}
              label={macro.label}
              value={macro.value}
            />
          ))}
        </ul>
      </div>

      {isGenerating ? (
        <div className="meal-card-spinner-layer" aria-hidden="true">
          <div className="meal-card-spinner-wrap">
            <LoaderCircle size={20} className="meal-card-spinner" />
            <span>Generating a fresh plan...</span>
          </div>
        </div>
      ) : null}
    </article>
  );
}
