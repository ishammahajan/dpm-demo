import { AppTopBar } from './components/AppTopBar'
import { BottomNav } from './components/BottomNav'
import { MealPlanScreen } from './screens/MealPlanScreen'
import { theme } from './styles/theme'

const placeholderMealData = {
  meal: {
    name: 'Paneer Tikka with Quinoa Salad',
    mealType: 'Dinner',
    time: '8:00 PM',
    calories: 620,
    protein: 38,
    carbs: 52,
    fat: 22,
    prepTime: '25 mins',
    tags: ['High Protein', 'Balanced Carbs', 'Vegetarian'],
  },
  ingredients: [
    { id: 1, name: 'Paneer', qty: '200g', inPantry: false },
    { id: 2, name: 'Quinoa', qty: '100g', inPantry: false },
    { id: 3, name: 'Bell Pepper', qty: '1 medium', inPantry: false },
    { id: 4, name: 'Yogurt', qty: '100g', inPantry: true },
    { id: 5, name: 'Cumin Powder', qty: '1 tsp', inPantry: true },
    { id: 6, name: 'Olive Oil', qty: '1 tbsp', inPantry: true },
  ],
  riaMessages: {
    pantryCheck: 'Pantry insights are scaffolded for the next phase.',
    swapSuggestion: 'Swap suggestions are scaffolded for the next phase.',
    orderConfirmation: 'Order confirmations are scaffolded for the next phase.',
  },
}

const quickPickerOptions = [
  'High Protein Dinner',
  'Vegetarian Lunch',
  'South Indian Breakfast',
  'Low Carb Snack',
  'Quick 15-min Meal',
]

function App() {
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
            mealData={placeholderMealData}
            quickPickerOptions={quickPickerOptions}
          />
        </main>
        <BottomNav activeTab="cart" />
      </div>
    </div>
  )
}

export default App
