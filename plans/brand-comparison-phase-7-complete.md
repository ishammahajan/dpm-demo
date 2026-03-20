## Phase 7 Complete: OrderConfirm and Pantry Updates

Updated downstream screens to consume brand-based line-item data and a single delivery partner model. Pantry estimation now uses cheapest brand pricing, and order confirmation copy/actions are aligned to Swiggy Instamart.

**Files created/changed:**
- plans/brand-comparison-phase-7-complete.md
- src/screens/OrderConfirmScreen.jsx
- src/screens/PantryCheckScreen.jsx

**Functions created/changed:**
- getCheapestPrice (brands-based)
- OrderConfirmScreen delivery partner and line-item brand rendering paths

**Tests created/changed:**
- N/A

**Review Status:** APPROVED

**Git Commit Message:**
refactor: align downstream screens to brands

- remove platform recommendation logic from order confirmation
- render selected brand details and Swiggy Instamart partner labels
- compute pantry estimates from cheapest available brand prices
