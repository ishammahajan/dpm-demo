## Phase 6 Complete: PriceCompareScreen Rebuild

Rebuilt the comparison screen into a Swiggy Instamart brand-selection experience with per-ingredient option cards, single-brand display handling, and brand-index cart resolution. Confirm-cart payloads now carry brand-centric line-item data aligned with App state refactors.

**Files created/changed:**
- plans/brand-comparison-phase-6-complete.md
- src/screens/PriceCompareScreen.jsx
- src/components/BrandOption.jsx
- src/components/PlatformPrice.jsx

**Functions created/changed:**
- getCheapestBrandIndex
- isValidBrandSelection
- hasValidSwapData
- getResolvedLineItem
- resolvedCartLineItems
- BrandOption

**Tests created/changed:**
- N/A

**Review Status:** APPROVED

**Git Commit Message:**
feat: rebuild compare screen for brands

- replace platform grid with brand-level option selection cards
- add Swiggy Instamart header and delivery estimate context
- emit brand-based confirm-cart payload and cart calculations
