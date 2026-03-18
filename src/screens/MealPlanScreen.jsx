import { Clock3, Drumstick, Flame, Sparkles, Wheat, Waves } from 'lucide-react'

function MacroStat({ icon, label, value }) {
  const IconComponent = icon

  return (
    <li className="macro-item">
      <p className="macro-label">
        <IconComponent size={14} />
        {label}
      </p>
      <p className="macro-value">{value}</p>
    </li>
  )
}

export function MealPlanScreen({ mealData, quickPickerOptions }) {
  const { meal, ingredients } = mealData
  const previewIngredients = ingredients.slice(0, 4)

  const macroStats = [
    { icon: Flame, label: 'Calories', value: `${meal.calories} kcal` },
    { icon: Drumstick, label: 'Protein', value: `${meal.protein} g` },
    { icon: Wheat, label: 'Carbs', value: `${meal.carbs} g` },
    { icon: Waves, label: 'Fat', value: `${meal.fat} g` },
  ]

  return (
    <section className="meal-screen">
      <div className="section-title-wrap">
        <div>
          <p className="screen-kicker">Screen 1</p>
          <h1 className="screen-title">Today&apos;s Meal Plan</h1>
          <p className="screen-note">
            Placeholder pipeline is active. Dynamic generation wiring comes next.
          </p>
        </div>
        <span className="title-badge">
          <Sparkles size={14} />
          Draft Shell
        </span>
      </div>

      <div className="quick-picker-row" aria-label="Meal type quick picker scaffold">
        {quickPickerOptions.map((option) => (
          <button key={option} type="button" className="quick-picker-pill" disabled>
            {option}
          </button>
        ))}
      </div>

      <article className="meal-card" aria-label="Meal plan placeholder card">
        <div className="meal-meta-row">
          <span className="meal-type-chip">{meal.mealType}</span>
          <span className="meal-time-chip">
            <Clock3 size={13} />
            {meal.time}
          </span>
          <span className="meal-time-chip">Prep {meal.prepTime}</span>
        </div>

        <h2 className="meal-name">{meal.name}</h2>

        <div className="tag-row">
          {meal.tags.map((tag) => (
            <span key={tag} className="meal-tag">
              {tag}
            </span>
          ))}
        </div>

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

        <div className="ingredient-panel">
          <p className="ingredient-title">Ingredient Preview</p>
          <ul className="ingredient-list">
            {previewIngredients.map((ingredient) => (
              <li key={ingredient.id}>
                {ingredient.name} ({ingredient.qty})
                <span className="ingredient-meta">
                  {' '}
                  - {ingredient.inPantry ? 'in pantry' : 'to buy'}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="scaffold-note">
          Ria bubble and budget guardrail components are scaffolded and ready for
          activation in upcoming phases.
        </p>

        <button type="button" className="primary-shell-button">
          Get Ingredients
        </button>
      </article>
    </section>
  )
}
