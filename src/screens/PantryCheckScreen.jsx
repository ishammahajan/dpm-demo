import { PrimaryCTA } from '../components/PrimaryCTA'

export function PantryCheckScreen({ mealData = {}, pantrySelections = {}, onBack = () => {} }) {
  const ingredientCount = Object.keys(pantrySelections).length
  const mealName = mealData?.meal?.name || 'your meal'

  return (
    <section className="meal-screen">
      <div className="meal-screen-content">
        <div className="section-title-wrap">
          <div>
            <p className="screen-kicker">Screen 2</p>
            <h1 className="screen-title">Pantry Check</h1>
            <p className="screen-note">
              {`Placeholder screen for ${mealName}. ${ingredientCount} ingredients are ready for pantry checks.`}
            </p>
          </div>
        </div>
      </div>

      <div className="sticky-cta-wrap">
        <PrimaryCTA label="Back to Meal Plan" onClick={onBack} />
      </div>
    </section>
  )
}
