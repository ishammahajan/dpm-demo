import { ArrowLeft } from 'lucide-react'

export function PriceCompareScreen({
  mealData = {},
  buyIngredientIds = [],
  selectedPlatformsByIngredientId = {},
  swapAcceptanceByIngredientId = {},
  onBack = () => {},
}) {
  const mealName = mealData?.meal?.name || 'your meal'
  const safeBuyIngredientIds = Array.isArray(buyIngredientIds) ? buyIngredientIds : []

  const selectedPlatformCount = safeBuyIngredientIds.filter(
    (ingredientId) => typeof selectedPlatformsByIngredientId?.[ingredientId] === 'string'
  ).length

  const acceptedSwapCount = safeBuyIngredientIds.filter((ingredientId) =>
    Boolean(swapAcceptanceByIngredientId?.[ingredientId])
  ).length

  return (
    <section className="meal-screen">
      <div className="meal-screen-content">
        <div className="pantry-header-row">
          <button type="button" className="pantry-back-button" onClick={onBack}>
            <ArrowLeft size={15} aria-hidden="true" />
            Back
          </button>
        </div>

        <div className="section-title-wrap">
          <div>
            <p className="screen-kicker">Screen 3</p>
            <h1 className="screen-title">Price Compare</h1>
            <p className="screen-note">
              {`Review live cart state for ${mealName}. Full price comparison UI arrives in the next phase.`}
            </p>
          </div>
        </div>

        <p className="pantry-summary-text" aria-live="polite">
          {`${safeBuyIngredientIds.length} buy ingredients tracked, ${selectedPlatformCount} platform defaults set, ${acceptedSwapCount} swaps accepted.`}
        </p>
      </div>
    </section>
  )
}
