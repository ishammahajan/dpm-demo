## Phase 1 Complete: Screen Routing and Pantry State Model

Implemented app-level screen routing and pantry selection state initialization without changing existing Screen 1 meal generation behavior. The app now navigates from Screen 1 to Screen 2 and back, while pantry selections are rehydrated from the active meal whenever meal data changes.

**Files created/changed:**

- src/App.jsx
- src/screens/PantryCheckScreen.jsx

**Functions created/changed:**

- createPantrySelections
- App
- PantryCheckScreen

**Tests created/changed:**

- No automated tests added in this phase.
- Validation run: `pnpm lint` and `pnpm build`.

**Review Status:** APPROVED

**Git Commit Message:**
feat: add pantry screen routing state

- add currentScreen navigation between meal and pantry views
- initialize and rehydrate pantrySelections from meal ingredients
- keep phase-1 meal generation and toast behavior intact
