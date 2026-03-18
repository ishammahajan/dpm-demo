# Plan: HealthifyCart Phase 3 Price Comparison and Swap Engine

**Created:** 2026-03-18
**Status:** Ready for Implementation
**Contract:** None - planned from raw request and HEALTHIFYCART_DEMO_CODEX.md

## Summary

This plan implements Codex Phase 3 by introducing a full price comparison screen, per-ingredient platform selection, and the swap suggestion flow driven by the active meal payload. It builds directly on the completed Phase 2 pantry state and navigation model, replacing the current Compare Prices placeholder behavior with real app flow and live cost math. The implementation keeps logic centralized in App-level state and uses reusable components so Phase 4 order confirmation can consume cart data without rework.

## Context & Analysis

**Relevant Files:**

- `src/App.jsx`: Currently owns `mealData`, `currentScreen`, and `pantrySelections`; must add Phase 3 navigation and cart/swap state.
- `src/screens/PantryCheckScreen.jsx`: Already computes buy list and projected budget; must forward selected buy ingredients into Phase 3 flow.
- `src/screens/PriceCompareScreen.jsx`: New Screen 3 component for itemized platform prices, total, budget projection, and swap UI.
- `src/components/PlatformPrice.jsx`: New reusable row/selector for Blinkit, Zepto, Swiggy prices with cheapest highlighting.
- `src/components/SwapCard.jsx`: New swap suggestion card with inline accept/reject controls and savings messaging.
- `src/components/BudgetBar.jsx`: Reused to show projected spend from base monthly spend + current cart total.
- `src/components/RiaBubble.jsx`: Reused for meal-specific `riaMessages.swapSuggestion` context.
- `src/data/constants.js`: Source of `platforms`, display names, and budget baseline values.
- `src/index.css`: Needs styles for Screen 3 layout, platform chips, active/cheapest states, savings badge, and sticky footer.

**Key Functions/Classes:**

- `App` in `src/App.jsx`: Should own cart derivation from pantry choices, per-item platform picks, swap acceptance state, and screen routing.
- `PantryCheckScreen` in `src/screens/PantryCheckScreen.jsx`: Should trigger transition to Price Compare instead of toast placeholder.
- `PriceCompareScreen` in `src/screens/PriceCompareScreen.jsx`: Should render buy-only ingredients, selection controls, live totals, and swap behavior.
- `BudgetBar` in `src/components/BudgetBar.jsx`: Should display projected spend for current cart scenario.
- `RiaBubble` in `src/components/RiaBubble.jsx`: Should render `mealData.riaMessages.swapSuggestion` when a swap candidate exists.

**Patterns & Conventions:**

- Keep app state in `App.jsx` via `useState`; avoid introducing Redux/Zustand/useReducer.
- Treat `mealData` as source-of-truth payload; avoid hardcoded ingredient names/prices/messages in UI components.
- Continue using `motion/react` animation primitives and existing CSS class architecture.
- Keep fallback-first behavior unchanged; Phase 3 must work with fallback and generated meal data.

**Dependencies:**

- `react` and `react-dom` (v19): app-level state and component rendering.
- `motion` (v12): transitions and contextual bubble/card entry animation.
- `lucide-react`: optional icons for price rows and savings indicators.
- Existing internal validation (`src/utils/mealValidation.js`): already enforces swap shape and platform price structure.

## Implementation Phases

### Phase 1: Extend App State for Price Compare and Cart Modeling

**Objective:** Replace the Phase 2 compare placeholder with real Screen 3 navigation and normalized cart state.

**Files to Modify/Create:**

- `src/App.jsx`: Add `price-compare` screen route and state for selected buy items, selected platforms, and swap decisions.
- `src/screens/PantryCheckScreen.jsx`: Wire `Compare Prices` CTA to pass current pantry selections into app-level compare flow.

**Steps:**

1. Add `price-compare` to screen ordering and navigation handlers for forward/back transitions.
2. Derive buy-candidate ingredients from current pantry selections (`Need to buy` items only).
3. Initialize platform selection per ingredient to cheapest available platform by default.
4. Track swap acceptance state keyed by ingredient id so totals update deterministically.
5. Replace `handleComparePrices` toast placeholder with navigation to Screen 3.
6. Lint and format.

**Acceptance Criteria:**

- [ ] Compare Prices CTA opens a dedicated Screen 3 route instead of a toast.
- [ ] Buy list includes only ingredients currently marked as need-to-buy in Screen 2.
- [ ] Each buy ingredient has a default selected platform equal to cheapest price.
- [ ] Swap state is tracked independently from raw `mealData` payload.
- [ ] Code follows project conventions.

**Manual Testing:** From Screen 2, toggle pantry ownership and enter Screen 3 repeatedly; verify buy items and defaults always mirror current toggle state.

---

### Phase 2: Build Price Comparison UI and Per-Ingredient Platform Selection

**Objective:** Render itemized platform pricing with cheapest highlighting and user override controls.

**Files to Modify/Create:**

- `src/screens/PriceCompareScreen.jsx`: New screen with list rendering, back action, total summary, and confirm CTA.
- `src/components/PlatformPrice.jsx`: New reusable platform selector row or chip-group per ingredient.
- `src/index.css`: Add styles for comparison cards, active platform state, and cheapest-price indicator.

**Steps:**

1. Build Screen 3 shell with title, back button, and sticky `Confirm Cart` CTA area.
2. Render one ingredient block per buy item showing name, quantity, and Blinkit/Zepto/Swiggy prices.
3. Highlight cheapest option visually while also indicating user-selected platform state.
4. Support tap-to-override platform choice per ingredient and recompute totals instantly.
5. Show real-time cart total based on current selected platform for each ingredient.
6. Lint and format.

**Acceptance Criteria:**

- [ ] Screen 3 lists only buyable ingredients and all three platform prices for each.
- [ ] Cheapest price is visibly highlighted for every ingredient.
- [ ] User can override default platform per ingredient.
- [ ] Cart total updates correctly with each override.
- [ ] Code follows project conventions.

**Manual Testing:** Use fallback meal and at least one generated meal; switch platform selections across multiple items and verify totals by manual arithmetic spot-check.

---

### Phase 3: Implement Swap Engine UX and Savings Accounting

**Objective:** Surface exactly one meal-driven swap suggestion with inline accept/reject and accurate savings impact.

**Files to Modify/Create:**

- `src/components/SwapCard.jsx`: New component with Ria-contextual swap message, nutrition reason, and accept/reject controls.
- `src/screens/PriceCompareScreen.jsx`: Detect swap-capable ingredient and apply swap state to row rendering and total math.
- `src/components/RiaBubble.jsx`: Reuse existing component for `mealData.riaMessages.swapSuggestion` near swap card.
- `src/index.css`: Add swap card, accepted-state, and savings badge styling.

**Steps:**

1. Locate the first buy-item with non-null `swap` data from current meal context.
2. Render swap suggestion UI with meal-specific Ria message and explicit accept/reject actions.
3. On accept, replace displayed ingredient data with swap values for pricing and quantity on Screen 3.
4. Show `Saved ₹X` badge using provided `swap.savings` and ensure total reflects swapped prices.
5. On reject, retain original ingredient and prices with no savings delta.
6. Lint and format.

**Acceptance Criteria:**

- [ ] Swap UI appears only when a valid swap object exists in active meal data.
- [ ] Ria swap message is sourced from `mealData.riaMessages.swapSuggestion`.
- [ ] Accepting swap updates displayed ingredient, cart total, and savings badge.
- [ ] Rejecting swap leaves original ingredient and total unchanged.
- [ ] Code follows project conventions.

**Manual Testing:** Accept then reject swap (and vice versa after reset path) to verify totals/savings remain mathematically correct and stable.

---

### Phase 4: Budget Projection, Confirm CTA Wiring, and Regression Stabilization

**Objective:** Finalize Screen 3 readiness for Phase 4 handoff with accurate projected budget and clean navigation behavior.

**Files to Modify/Create:**

- `src/screens/PriceCompareScreen.jsx`: Add `BudgetBar`, projected spend text, and `Confirm Cart` handler wiring.
- `src/App.jsx`: Add forward navigation hook to future confirmation step and preserve selected cart state.
- `src/index.css`: Final spacing, sticky footer overlap, and responsive polish for 430px frame.

**Steps:**

1. Render `BudgetBar` on Screen 3 using `spentSoFar + currentCartTotal` projection.
2. Add bottom summary section showing total, savings, and `Confirm Cart` CTA.
3. Wire CTA to next-screen placeholder route/state needed for Phase 4 (without building confirmation screen yet).
4. Verify back navigation preserves platform overrides and swap decision state.
5. Run lint/build and perform regression checks for Screen 1 and Screen 2 behaviors.
6. Lint and format.

**Acceptance Criteria:**

- [ ] Budget bar reflects projected spend based on current cart choices.
- [ ] Confirm Cart CTA is present, styled, and wired for next-phase flow.
- [ ] Back/forward navigation preserves Screen 3 user choices.
- [ ] No regressions in meal generation and pantry check flows.
- [ ] Code follows project conventions.

**Manual Testing:** Complete flow Screen 1 -> Screen 2 -> Screen 3 -> back -> Screen 3 using both fallback and generated meals; verify state persistence and budget math.

## Open Questions

1. Should platform overrides persist if the user returns to Screen 2 and changes pantry toggles?
   - **Option A:** Reset all platform picks and swap decision whenever buy-list composition changes.
   - **Option B:** Preserve picks for still-present ingredient ids and only initialize newly added items.
   - **Recommendation:** Option B, because it better matches user intent and reduces surprise while still keeping state valid.

2. How should swap acceptance affect platform choice for the swapped ingredient?
   - **Option A:** Auto-select the cheapest platform for swap prices immediately on accept.
   - **Option B:** Keep previously selected platform key and apply swap price from that same platform.
   - **Recommendation:** Option A, because Phase 3 prioritizes cost optimization and aligns with cheaper-by-default product principle.

## Risks & Mitigation

- **Risk:** Inconsistent totals if original and swapped ingredient models are mixed in calculations.
  - **Mitigation:** Build one normalized cart-line selector function that resolves active item payload (original vs swapped) before all price math.

- **Risk:** State drift when meal regeneration happens after visiting Screen 3.
  - **Mitigation:** Reinitialize compare-state maps whenever ingredient identity set changes with a fresh meal payload.

- **Risk:** UX confusion between cheapest highlight and user-selected platform.
  - **Mitigation:** Use distinct visual treatments (for example cheapest badge plus separate selected ring/check state).

- **Risk:** Edge-case crashes from malformed prices despite validation.
  - **Mitigation:** Guard all price reads with numeric checks and provide safe fallback value handling in totals.

## Success Criteria

- [ ] Screen 3 exists and is reachable from Screen 2 with animated navigation.
- [ ] Need-to-buy ingredients display per-platform pricing with cheapest defaults.
- [ ] User platform overrides update totals in real time.
- [ ] Swap suggestion appears and updates cart math/savings correctly on accept.
- [ ] Budget projection updates with current cart total and remains accurate.
- [ ] Compare flow works for both fallback and API-generated meals without regressions.
