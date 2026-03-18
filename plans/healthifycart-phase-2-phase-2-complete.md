## Phase 2 Complete: Pantry Check Screen and Ingredient Toggle UX

Implemented Screen 2 as a full pantry checklist with reusable ingredient rows and explicit Have it versus Need to buy controls. Pantry state edits now flow through app-level callbacks while preserving the current-meal data model and navigation between Screen 1 and Screen 2.

**Files created/changed:**

- src/App.jsx
- src/screens/PantryCheckScreen.jsx
- src/components/IngredientCard.jsx
- src/index.css

**Functions created/changed:**

- App
- PantryCheckScreen
- IngredientCard
- handlePantryToggle
- handleComparePrices

**Tests created/changed:**

- No automated tests added in this phase.
- Validation run: `pnpm lint` and `pnpm build`.

**Review Status:** APPROVED

**Git Commit Message:**
feat: build pantry ingredient toggle UI

- replace pantry placeholder with ingredient checklist screen
- add reusable IngredientCard with have and need toggle states
- wire App callbacks for pantry edits and compare-prices placeholder
