## Phase 3 Complete: AI Prompt and Schema Update

Reworked the meal-generation contract from platform price maps to Swiggy brand arrays in both prompt instructions and JSON schema examples. This aligns AI output expectations with the new `brands` payload shape used by validation and UI phases.

**Files created/changed:**
- plans/brand-comparison-phase-3-complete.md
- src/api/generateMeal.js

**Functions created/changed:**
- SYSTEM_PROMPT
- JSON_SCHEMA
- buildUserMessage

**Tests created/changed:**
- N/A

**Review Status:** APPROVED

**Git Commit Message:**
refactor: update ai schema to brand arrays

- rewrite generation rules for Swiggy Instamart brand options
- replace ingredient and swap prices objects with brands arrays
- align user prompt text with brand-level pricing requirements
