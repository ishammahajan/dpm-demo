## Phase 2 Complete: Migrate Fallback Data to 3-Day Aggregated Plan

Converted fallback meal data to the new multi-day contract with three distinct day meals and one deduplicated aggregated ingredient list. The payload now preserves Paneer Tikka as Day 1, includes realistic Day 2 and Day 3 meals, and keeps exactly one swap on the most expensive buyable ingredient. Multi-day-aware Ria messages were updated to reflect aggregated shopping context.

**Files created/changed:**
- `src/data/fallbackMeal.js`

**Functions created/changed:**
- `fallbackMealData` payload structure (`days`, aggregated `ingredients`, updated `riaMessages`)

**Tests created/changed:**
- None (no automated test harness configured in repository)

**Review Status:** APPROVED

**Git Commit Message:**
feat: expand fallback to 3-day plan

- replace single-meal fallback with three-day days array
- aggregate and deduplicate ingredient list with combined quantities
- update ria fallback copy for multi-day pantry and swap context