## Phase 3 Complete: Data Layer and OpenRouter Client

Implemented the fallback-first meal data model and OpenRouter generation client with defensive parsing and validation guards. This phase introduced data and API modules only, preserving the boundary that UI interaction wiring is handled in the next phase.

**Files created/changed:**

- src/data/fallbackMeal.js
- src/data/constants.js
- src/api/config.js
- src/api/generateMeal.js
- src/utils/mealValidation.js

**Functions created/changed:**

- generateMealPlan
- hasMinimumMealStructure
- stripMarkdownFences
- extractJsonCandidate
- parseJsonContent
- getCompletionContent

**Tests created/changed:**

- No automated tests added in this phase.
- Validation run: `pnpm lint` and `pnpm build`.

**Review Status:** APPROVED

**Git Commit Message:**
feat: add meal data and openrouter client

- Add codex fallback meal dataset and platform constants
- Implement OpenRouter meal generation with robust parsing
- Add payload validation helpers and safe failure envelope
