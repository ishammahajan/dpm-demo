## Phase 1 Complete: Expand AI Contract to Multi-Day Payload

Expanded meal generation and validation from single-meal output to a multi-day contract based on a `days` array and one aggregated ingredient list. The generator now accepts normalized day count input (3-7) and builds request prompts accordingly, while validation enforces day structure and deduplicated ingredient naming. Existing swap, platform-pricing, and Ria-message guards remain intact.

**Files created/changed:**
- `src/api/generateMeal.js`
- `src/utils/mealValidation.js`

**Functions created/changed:**
- `generateMealPlan`
- `normalizeDayCount`
- `normalizeGenerationInput`
- `buildUserMessage`
- `hasMinimumMealStructure`
- `hasValidMeal`
- `hasValidDays`
- `hasDuplicateIngredientNames`

**Tests created/changed:**
- None (no automated test harness configured in repository)

**Review Status:** APPROVED with minor recommendations

**Git Commit Message:**
feat: add multi-day meal contract

- update AI prompt and schema for N-day plan output
- validate days array structure and deduplicated ingredients
- support flexible generator inputs with day count normalization