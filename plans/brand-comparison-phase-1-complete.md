## Phase 1 Complete: Data Layer - Constants and Fallback Meal

Shifted the data model from platform-based pricing to Swiggy brand-based pricing at the constants and fallback payload layers. This establishes the canonical `brands` array shape used by all downstream phases.

**Files created/changed:**
- plans/brand-comparison-phase-1-complete.md
- src/data/constants.js
- src/data/fallbackMeal.js

**Functions created/changed:**
- N/A (data and export shape updates only)

**Tests created/changed:**
- N/A

**Review Status:** APPROVED

**Git Commit Message:**
refactor: shift pricing data to brands

- replace platform constants with delivery partner metadata
- convert fallback ingredients and swap payloads to brands arrays
- remove platform-specific copy from swap guidance
