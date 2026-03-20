## Phase 4 Complete: Screen 1 Multi-Day UI Redesign

Replaced the Screen 1 single-meal presentation with a multi-day planning interface that includes a 3-7 day slider, expandable daily cards, and a trailing `+` custom-preference chip. The daily overview is now compact by default and expands in-place to reveal macro details and day-level ingredient info when available, while preserving the aggregated ingredient preview for purchasing flow continuity.

**Files created/changed:**
- `src/screens/MealPlanScreen.jsx`
- `src/components/MealTypePicker.jsx`
- `src/index.css`
- `src/App.jsx`

**Functions created/changed:**
- `MealPlanScreen`
- `clampDayCount`
- `formatMacroValue`
- `getDayLabel`
- `formatDayIngredient`
- `handleCustomInputToggle`
- `handleDayCardToggle`
- `handleDaySliderChange`
- `handleDaySliderCommit`
- `handleDaySliderKeyUp`
- `handlePlanningDayCountChange`

**Tests created/changed:**
- None (no automated test harness configured in repository)

**Review Status:** APPROVED

**Git Commit Message:**
feat: redesign screen 1 for multi-day plans

- add 3-7 day slider with commit-aware generation wiring
- add expandable daily cards with macros and ingredient details
- add trailing plus chip and inline custom preference generate bar