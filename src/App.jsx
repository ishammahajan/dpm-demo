import { useEffect, useRef, useState } from 'react'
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

const GENERATION_FAILURE_MESSAGE = "Couldn't generate — using current plan"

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
    const requestId = latestRequestRef.current + 1
    latestRequestRef.current = requestId

    setActiveQuickPick(label)
    setIsGenerating(true)

    const result = await generateMealPlan(label)

    if (requestId !== latestRequestRef.current) {
      return
    }

    if (result.success && result.data) {
      setMealData(result.data)
    } else {
      setToastMessage(GENERATION_FAILURE_MESSAGE)
    }

    setIsGenerating(false)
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
    '--shell-bg': theme.colors.shellBackground,
    '--body-text': theme.colors.textBody,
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
