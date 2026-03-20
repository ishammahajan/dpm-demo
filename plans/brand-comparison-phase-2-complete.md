## Phase 2 Complete: Validation Layer Update

Updated meal payload validation to use the new brand-array pricing model for ingredients and swaps. This keeps fallback and AI responses guarded by the same defensive shape checks under the new schema.

**Files created/changed:**
- plans/brand-comparison-phase-2-complete.md
- src/utils/mealValidation.js

**Functions created/changed:**
- hasValidBrands
- isValidSwap
- hasMinimumMealStructure

**Tests created/changed:**
- N/A

**Review Status:** APPROVED

**Git Commit Message:**
refactor: validate brand pricing schema

- replace platform price-map checks with brands array validation
- update ingredient and swap guards to require brands
- keep defensive finite-number validation for fallback safety
