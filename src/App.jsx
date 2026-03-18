import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion as Motion } from 'motion/react'
import { OPENROUTER_API_KEY } from './api/config'
import { generateMealPlan } from './api/generateMeal'
import { AppTopBar } from './components/AppTopBar'
import { BottomNav } from './components/BottomNav'
import { Toast } from './components/Toast'
import { fallbackMealData } from './data/fallbackMeal'
import { MealPlanScreen } from './screens/MealPlanScreen'
import { PantryCheckScreen } from './screens/PantryCheckScreen'
import { theme } from './styles/theme'

const QUICK_PICKER_OPTIONS = [
  'High Protein Dinner',
  'Vegetarian Lunch',
  'South Indian Breakfast',
  'Low Carb Snack',
  'Quick 15-min Meal',
]

const IS_FALLBACK_ONLY_MODE = OPENROUTER_API_KEY.trim().length === 0
const FALLBACK_MODE_MESSAGE =
  'Fallback demo mode active. Add VITE_OPENROUTER_KEY to regenerate plans.'
const GENERATION_FAILURE_MESSAGE = "Couldn't generate - using current plan"
const COMPARE_PRICES_PLACEHOLDER_MESSAGE =
  'Compare prices is coming in Phase 3.'
const SCREEN_ORDER = {
  'meal-plan': 0,
  'pantry-check': 1,
}

const screenTransitionVariants = {
  initial: (direction) => ({
    opacity: 0.45,
    x: direction > 0 ? '12%' : '-12%',
  }),
  animate: {
    opacity: 1,
    x: '0%',
    transition: {
      duration: 0.3,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: (direction) => ({
    opacity: 0.45,
    x: direction > 0 ? '-12%' : '12%',
    transition: {
      duration: 0.24,
      ease: [0.4, 0, 1, 1],
    },
  }),
}

function createPantrySelections(ingredients) {
  if (!Array.isArray(ingredients)) {
    return {}
  }

  return ingredients.reduce((selections, ingredient) => {
    if (ingredient?.id === undefined || ingredient?.id === null) {
      return selections
    }

    selections[String(ingredient.id)] = Boolean(ingredient.inPantry)
    return selections
  }, {})
}

function App() {
  const [mealData, setMealData] = useState(() => fallbackMealData)
  const [currentScreen, setCurrentScreen] = useState('meal-plan')
  const [transitionDirection, setTransitionDirection] = useState(1)
  const [pantrySelections, setPantrySelections] = useState(() =>
    createPantrySelections(fallbackMealData.ingredients)
  )
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeQuickPick, setActiveQuickPick] = useState('')
  const [toastMessage, setToastMessage] = useState('')
  const latestRequestRef = useRef(0)

  useEffect(() => {
    setPantrySelections(createPantrySelections(mealData.ingredients))
  }, [mealData.ingredients])

  useEffect(() => {
    if (!toastMessage) {
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      setToastMessage('')
    }, 2200)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [toastMessage])

  async function handleQuickPick(label) {
    setActiveQuickPick(label)

    if (IS_FALLBACK_ONLY_MODE) {
      setToastMessage(FALLBACK_MODE_MESSAGE)
      return
    }

    const requestId = latestRequestRef.current + 1
    latestRequestRef.current = requestId
    setIsGenerating(true)

    try {
      const result = await generateMealPlan(label)

      if (requestId !== latestRequestRef.current) {
        return
      }

      if (result.success && result.data) {
        setMealData(result.data)
      } else {
        setToastMessage(GENERATION_FAILURE_MESSAGE)
      }
    } finally {
      if (requestId === latestRequestRef.current) {
        setIsGenerating(false)
      }
    }
  }

  function navigateToScreen(nextScreen) {
    const currentOrder = SCREEN_ORDER[currentScreen] ?? 0
    const nextOrder = SCREEN_ORDER[nextScreen] ?? currentOrder
    const nextDirection = nextOrder > currentOrder ? 1 : -1

    setTransitionDirection(nextDirection)
    setCurrentScreen(nextScreen)
  }

  function toPantryCheck() {
    navigateToScreen('pantry-check')
  }

  function toMealPlan() {
    navigateToScreen('meal-plan')
  }

  function handlePantryToggle(ingredientId, isInPantry) {
    if (ingredientId === undefined || ingredientId === null) {
      return
    }

    const key = String(ingredientId)

    setPantrySelections((previousSelections) => ({
      ...previousSelections,
      [key]: Boolean(isInPantry),
    }))
  }

  function handleComparePrices() {
    setToastMessage(COMPARE_PRICES_PLACEHOLDER_MESSAGE)
  }

  const appTokenStyles = {
    '--mobile-max-width': `${theme.layout.mobileMaxWidth}px`,
    '--brand-green': theme.colors.primaryGreen,
    '--nav-dark': theme.colors.darkBackground,
    '--card-bg': theme.colors.cardBackground,
    '--surface-bg': theme.colors.surfaceBackground,
    '--heading-text': theme.colors.textHeading,
  }

  return (
    <div className="app-shell" style={appTokenStyles}>
      <div className="mobile-frame">
        <AppTopBar userName="Ananya" />
        <main className="app-main">
          <AnimatePresence initial={false} mode="wait" custom={transitionDirection}>
            <Motion.div
              key={currentScreen}
              className="screen-transition-wrap"
              variants={screenTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              custom={transitionDirection}
            >
              {currentScreen === 'meal-plan' ? (
                <MealPlanScreen
                  mealData={mealData}
                  quickPickerOptions={QUICK_PICKER_OPTIONS}
                  activeQuickPick={activeQuickPick}
                  isGenerating={isGenerating}
                  isFallbackOnlyMode={IS_FALLBACK_ONLY_MODE}
                  onQuickPick={handleQuickPick}
                  onPrimaryCtaClick={toPantryCheck}
                />
              ) : (
                <PantryCheckScreen
                  mealData={mealData}
                  pantrySelections={pantrySelections}
                  onPantryToggle={handlePantryToggle}
                  onBack={toMealPlan}
                  onComparePrices={handleComparePrices}
                />
              )}
            </Motion.div>
          </AnimatePresence>
        </main>
        <Toast message={toastMessage} isVisible={Boolean(toastMessage)} />
        <BottomNav activeTab="cart" />
      </div>
    </div>
  )
}

export default App
