## Phase 2 Complete: Build Price Comparison UI and Per-Ingredient Platform Selection

Phase 2 replaced the Screen 3 placeholder with a functional price comparison experience. Users now see all buy-items with platform-wise pricing, cheapest-platform highlights, per-item platform override controls, and a live cart total derived from current selections.

**Files created/changed:**

- src/App.jsx
- src/screens/PriceCompareScreen.jsx
- src/components/PlatformPrice.jsx
- src/index.css

**Functions created/changed:**

- handlePlatformSelection
- getIngredientMap
- getCheapestPlatform
- isValidPlatformPrice
- PlatformPrice
- PriceCompareScreen

**Tests created/changed:**

- No test files added in this phase.
- Validation run: `npm run lint` (pass)

**Review Status:** APPROVED

**Git Commit Message:**
feat: add platform compare selection UI

- build screen 3 ingredient-wise platform pricing layout
- add reusable platform selector with cheapest/selected badges
- wire app-level platform override handler and live cart total
