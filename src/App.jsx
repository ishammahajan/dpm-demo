import { useEffect, useRef, useState } from 'react'
import { OPENROUTER_API_KEY } from './api/config'
import { generateMealPlan } from './api/generateMeal'
import { AppTopBar } from './components/AppTopBar'
import { BottomNav } from './components/BottomNav'
import { Toast } from './components/Toast'
import { fallbackMealData } from './data/fallbackMeal'
import { MealPlanScreen } from './screens/MealPlanScreen'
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

function App() {
  const [mealData, setMealData] = useState(() => fallbackMealData)
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeQuickPick, setActiveQuickPick] = useState('')
  const [toastMessage, setToastMessage] = useState('')
  const latestRequestRef = useRef(0)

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

  function handlePrimaryCtaClick() {
    // Phase 4 scope is Screen 1 only. Navigation wiring starts in later phases.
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
          <MealPlanScreen
            mealData={mealData}
            quickPickerOptions={QUICK_PICKER_OPTIONS}
            activeQuickPick={activeQuickPick}
            isGenerating={isGenerating}
            isFallbackOnlyMode={IS_FALLBACK_ONLY_MODE}
            onQuickPick={handleQuickPick}
            onPrimaryCtaClick={handlePrimaryCtaClick}
          />
        </main>
        <Toast message={toastMessage} isVisible={Boolean(toastMessage)} />
        <BottomNav activeTab="cart" />
      </div>
    </div>
  )
}

export default App
