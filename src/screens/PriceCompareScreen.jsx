import { ArrowLeft } from 'lucide-react'
import { PrimaryCTA } from '../components/PrimaryCTA'
import { PlatformPrice } from '../components/PlatformPrice'
import { platforms, userBudget } from '../data/constants'

function getIngredientMap(ingredients) {
  if (!Array.isArray(ingredients)) {
    return {}
  }

  return ingredients.reduce((ingredientMap, ingredient) => {
    const ingredientId = ingredient?.id

    if (ingredientId === undefined || ingredientId === null) {
      return ingredientMap
    }

    ingredientMap[String(ingredientId)] = ingredient
    return ingredientMap
  }, {})
}

function getCheapestPlatform(prices) {
  const defaultPlatform = platforms[0] ?? 'blinkit'

  const cheapestPlatform = platforms.reduce((currentCheapest, platform) => {
    const platformPrice = prices?.[platform]

    if (!Number.isFinite(platformPrice) || platformPrice < 0) {
      return currentCheapest
    }

    if (!currentCheapest || platformPrice < currentCheapest.price) {
      return { platform, price: platformPrice }
    }

    return currentCheapest
  }, null)

  return cheapestPlatform?.platform ?? defaultPlatform
}

function isValidPlatformPrice(platform, prices) {
  if (typeof platform !== 'string') {
    return false
  }

  const platformPrice = prices?.[platform]
  return Number.isFinite(platformPrice) && platformPrice >= 0
}

export function PriceCompareScreen({
  mealData = {},
  buyIngredientIds = [],
  selectedPlatformsByIngredientId = {},
  onPlatformSelect = () => {},
  onBack = () => {},
}) {
  const mealName = mealData?.meal?.name || 'your meal'
  const safeBuyIngredientIds = Array.isArray(buyIngredientIds) ? buyIngredientIds : []
  const ingredients = Array.isArray(mealData?.ingredients) ? mealData.ingredients : []
  const ingredientMap = getIngredientMap(ingredients)
  const buyIngredients = safeBuyIngredientIds
    .map((ingredientId) => {
      const key = String(ingredientId)
      const ingredient = ingredientMap[key]

      if (!ingredient) {
        return null
      }

      return {
        key,
        ingredient,
      }
    })
    .filter(Boolean)

  const cartTotal = buyIngredients.reduce((runningTotal, buyItem) => {
    const prices = buyItem.ingredient?.prices
    const selectedPlatform = selectedPlatformsByIngredientId?.[buyItem.key]
    const resolvedPlatform = isValidPlatformPrice(selectedPlatform, prices)
      ? selectedPlatform
      : getCheapestPlatform(prices)
    const selectedPrice = prices?.[resolvedPlatform]

    if (!Number.isFinite(selectedPrice) || selectedPrice < 0) {
      return runningTotal
    }

    return runningTotal + selectedPrice
  }, 0)

  const selectedPlatformCount = buyIngredients.filter(({ key, ingredient }) => {
    const selectedPlatform = selectedPlatformsByIngredientId?.[key]
    return isValidPlatformPrice(selectedPlatform, ingredient?.prices)
  }).length

  return (
    <section className="meal-screen price-compare-screen">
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
              {`Review live prices for ${mealName} and choose your preferred platform for each item.`}
            </p>
          </div>
        </div>

        <p className="pantry-summary-text" aria-live="polite">
          {`${buyIngredients.length} ingredients to buy, ${selectedPlatformCount} selected platforms, Est. ${userBudget.currency}${cartTotal.toLocaleString('en-IN')}.`}
        </p>

        {buyIngredients.length === 0 ? (
          <p className="pantry-empty-state">
            No items to buy right now. Go back to pantry check and mark at least one ingredient as
            need-to-buy.
          </p>
        ) : (
          <ul className="price-compare-list" aria-label="Price comparison by ingredient">
            {buyIngredients.map(({ key, ingredient }) => {
              const ingredientName = ingredient?.name || 'Ingredient'
              const ingredientQty = ingredient?.qty || 'Qty not available'
              const prices = ingredient?.prices
              const cheapestPlatform = getCheapestPlatform(prices)
              const selectedPlatform = selectedPlatformsByIngredientId?.[key]
              const resolvedPlatform = isValidPlatformPrice(selectedPlatform, prices)
                ? selectedPlatform
                : cheapestPlatform
              const selectedPrice = prices?.[resolvedPlatform]

              return (
                <li key={key} className="price-compare-list-item">
                  <article className="price-ingredient-card">
                    <div className="price-ingredient-header">
                      <div>
                        <h2 className="price-ingredient-name">{ingredientName}</h2>
                        <p className="price-ingredient-qty">{ingredientQty}</p>
                      </div>
                      <p className="price-selected-summary">
                        {`Selected ${userBudget.currency}${
                          Number.isFinite(selectedPrice) && selectedPrice >= 0
                            ? selectedPrice.toLocaleString('en-IN')
                            : '0'
                        }`}
                      </p>
                    </div>

                    <div className="platform-price-grid" role="group" aria-label={`${ingredientName} platforms`}>
                      {platforms.map((platform) => {
                        const platformPrice = prices?.[platform]

                        return (
                          <PlatformPrice
                            key={platform}
                            platform={platform}
                            price={platformPrice}
                            currency={userBudget.currency}
                            isSelected={resolvedPlatform === platform}
                            isCheapest={cheapestPlatform === platform}
                            onSelect={(nextPlatform) => onPlatformSelect(key, nextPlatform)}
                          />
                        )
                      })}
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className="sticky-cta-wrap price-compare-footer">
        <div className="price-total-card" aria-live="polite">
          <p className="price-total-label">Current Cart Total</p>
          <p className="price-total-value">{`${userBudget.currency}${cartTotal.toLocaleString('en-IN')}`}</p>
        </div>
        <PrimaryCTA label="Confirm Cart" disabled />
      </div>
    </section>
  )
}
