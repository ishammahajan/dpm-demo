## Phase 6 Complete: Onboarding-Driven Budget Bars

Migrated budget usage in Screens 2-4 from fixed monthly limit values to onboarding-derived runtime budget props from App. The demo spent baseline remains fixed at ₹2,340 and currency formatting remains unchanged.

**Files created/changed:**
- src/App.jsx
- src/screens/PantryCheckScreen.jsx
- src/screens/PriceCompareScreen.jsx
- src/screens/OrderConfirmScreen.jsx
- src/data/constants.js

**Functions created/changed:**
- App
- PantryCheckScreen
- PriceCompareScreen
- OrderConfirmScreen

**Tests created/changed:**
- No automated tests added (project has no test harness configured)

**Review Status:** APPROVED

**Git Commit Message:**
refactor: use onboarding budget across screens

- Derive runtime budget in App from onboarding preferences
- Pass budget props into pantry, compare, and confirm screens
- Keep spent baseline and currency defaults centralized in constants