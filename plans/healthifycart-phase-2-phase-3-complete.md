## Phase 3 Complete: Summary Math, Budget Bar, and Contextual Ria Message

Added the Phase 2 intelligence layer on Screen 2 with live buy-count and estimated-cost math driven by pantry toggle state. The screen now also surfaces the budget guardrail and the pantry-specific Ria message using meal-driven data contracts.

**Files created/changed:**

- src/screens/PantryCheckScreen.jsx
- src/index.css

**Functions created/changed:**

- PantryCheckScreen
- getCheapestPrice

**Tests created/changed:**

- No automated tests added in this phase.
- Validation run: `pnpm lint` and `pnpm build`.

**Review Status:** APPROVED

**Git Commit Message:**
feat: add pantry summary and budget context

- compute buy-count and estimated total from pantrySelections
- render budget bar with user budget constants on screen 2
- show pantry-specific Ria message with contextual entry animation
