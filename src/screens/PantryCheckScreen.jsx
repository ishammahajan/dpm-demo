import { ArrowLeft } from 'lucide-react'
import { IngredientCard } from '../components/IngredientCard'
import { PrimaryCTA } from '../components/PrimaryCTA'

export function PantryCheckScreen({
  mealData = {},
  pantrySelections = {},
  onPantryToggle = () => {},
  onBack = () => {},
  onComparePrices = () => {},
}) {
  const ingredients = Array.isArray(mealData?.ingredients) ? mealData.ingredients : []
  const mealName = mealData?.meal?.name || 'your meal'

  function getPantrySelection(ingredient) {
    const ingredientId = ingredient?.id
    const key = String(ingredientId)

    if (Object.hasOwn(pantrySelections, key)) {
      return Boolean(pantrySelections[key])
    }

    return Boolean(ingredient?.inPantry)
  }

  return (
    <section className="meal-screen pantry-screen">
      <div className="meal-screen-content">
        <div className="pantry-header-row">
          <button type="button" className="pantry-back-button" onClick={onBack}>
            <ArrowLeft size={15} aria-hidden="true" />
            Back
          </button>
        </div>

        <div className="section-title-wrap">
          <div>
            <p className="screen-kicker">Screen 2</p>
            <h1 className="screen-title">Pantry Check</h1>
            <p className="screen-note">
              {`Review ingredients for ${mealName} and mark what you already have.`}
            </p>
          </div>
        </div>

        {ingredients.length === 0 ? (
          <p className="pantry-empty-state">
            No ingredients found for this meal. Go back and generate another meal plan.
          </p>
        ) : (
          <ul className="pantry-ingredient-list" aria-label="Meal ingredients">
            {ingredients.map((ingredient, index) => {
              const ingredientId = ingredient?.id
              const ingredientName = ingredient?.name || 'Ingredient'
              const ingredientQty = ingredient?.qty || 'Qty not available'
              const canToggle = ingredientId !== undefined && ingredientId !== null
              const isInPantry = getPantrySelection(ingredient)

              return (
                <li
                  key={ingredientId ?? `${ingredientName}-${index}`}
                  className="pantry-ingredient-list-item"
                >
                  <IngredientCard
                    name={ingredientName}
                    qty={ingredientQty}
                    isInPantry={isInPantry}
                    onChange={(nextValue) => onPantryToggle(ingredientId, nextValue)}
                    disabled={!canToggle}
                  />
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className="sticky-cta-wrap">
        <PrimaryCTA label="Compare Prices" onClick={onComparePrices} />
      </div>
    </section>
  )
}
