# Plan: HealthifyCart Phase 2 Pantry Check Screen

**Created:** 2026-03-18
**Status:** Ready for Implementation
**Contract:** None - planned from raw request and HEALTHIFYCART_DEMO_CODEX.md

## Summary

This plan implements the full Phase 2 Pantry Check experience on top of the completed Phase 1 single-screen app. It introduces screen navigation, pantry ownership toggles, dynamic buy-cost estimation, and the first contextual Ria message while preserving fallback-first behavior and existing meal generation flow. The approach keeps state management lightweight in `App.jsx` and uses reusable components to support later Phase 3 and 4 work. Styling and motion will follow the existing custom CSS + `motion` package conventions already in the repository.

## Context & Analysis

**Relevant Files:**

- `src/App.jsx`: Current root state owner (`mealData`, generation state, toast); will add screen routing and pantry selection state.
- `src/screens/MealPlanScreen.jsx`: Existing Screen 1; will receive navigation callback updates only.
- `src/screens/PantryCheckScreen.jsx`: New Screen 2 implementation for ingredient toggles, summary, budget bar, and Ria bubble.
- `src/components/BudgetBar.jsx`: Existing reusable budget component; will be used live on Screen 2.
- `src/components/RiaBubble.jsx`: Existing reusable component; will display `mealData.riaMessages.pantryCheck` contextually.
- `src/components/PrimaryCTA.jsx`: Existing button component; reused for `Compare Prices` CTA.
- `src/data/constants.js`: Source of budget values and platform keys required for cost calculations.
- `src/index.css`: Existing style system; will add Pantry Check screen, toggle, and transition classes.

**Key Functions/Classes:**

- `App` in `src/App.jsx`: Will manage `currentScreen`, pantry selection state, screen transitions, and navigation handlers.
- `MealPlanScreen` in `src/screens/MealPlanScreen.jsx`: Will trigger transition from Screen 1 to Screen 2 via `onPrimaryCtaClick`.
- `BudgetBar` in `src/components/BudgetBar.jsx`: Will render monthly spend context on Screen 2.
- `RiaBubble` in `src/components/RiaBubble.jsx`: Will surface meal-specific pantry guidance.

**Patterns & Conventions:**

- Keep state management simple with `useState` in `App.jsx`; avoid external state libraries.
- Maintain data-driven rendering from `mealData` only; do not hardcode meal-specific labels or prices.
- Preserve fallback-first behavior and non-blocking generation UX from Phase 1.
- Use existing custom CSS class architecture in `src/index.css` (avoid large styling paradigm shifts).

**Dependencies:**

- `react` and `react-dom` (v19): component state and screen composition.
- `motion` (v12): use `motion/react` primitives for slide transitions and fade-ins.
- `lucide-react`: iconography for toggle and navigation affordances.

## Implementation Phases

### Phase 1: Screen Routing and Pantry State Model

**Objective:** Introduce multi-screen flow and durable pantry toggle state without breaking Screen 1 behavior.

**Files to Modify/Create:**

- `src/App.jsx`: Add screen routing state, pantry selection state, and handlers.
- `src/screens/MealPlanScreen.jsx`: Keep UI intact while wiring CTA to navigate to Screen 2.

**Steps:**

1. Add `currentScreen` state in `App.jsx` with Screen 1 default and explicit transition handlers (`toPantryCheck`, `toMealPlan`).
2. Add pantry ownership state keyed by ingredient id, initialized from `mealData.ingredients` and reset when meal data changes.
3. Keep existing meal generation and toast behavior unchanged while ensuring new meal generation rehydrates pantry defaults correctly.
4. Render screens conditionally from `currentScreen` so Screen 1 and Screen 2 share the same `mealData` source.
5. Lint and format.

**Acceptance Criteria:**

- [ ] `Get Ingredients` from Screen 1 transitions to Screen 2 via app-level screen state.
- [ ] Returning back from Screen 2 restores Screen 1 with previous meal context intact.
- [ ] Generating a new meal resets pantry ownership defaults based on new ingredient `inPantry` values.
- [ ] Existing Screen 1 interactions (quick picker, spinner, toast) continue to work.
- [ ] Code follows project conventions.

**Manual Testing:** Verify Screen 1 -> Screen 2 navigation and back navigation across both fallback data and at least one generated meal.

---

### Phase 2: Build Pantry Check Screen and Ingredient Toggle UX

**Objective:** Implement Screen 2 ingredient checklist with clear pantry/buy toggles and meal-driven content.

**Files to Modify/Create:**

- `src/screens/PantryCheckScreen.jsx`: New screen component for pantry checking.
- `src/components/IngredientCard.jsx`: New reusable ingredient row component with `Have it`/`Need to buy` toggle.
- `src/index.css`: Add style rules for pantry rows, toggle buttons, summary container, and screen-specific spacing.

**Steps:**

1. Create `PantryCheckScreen` that renders all ingredients from `mealData.ingredients` with quantity and status.
2. Add reusable `IngredientCard` with explicit toggle affordance and visual state colors (green for have, red for buy).
3. Pre-populate each toggle from app-level pantry selection state and support live changes through callbacks.
4. Add a back control to return to Screen 1 and a primary `Compare Prices` CTA for progression to Phase 3.
5. Lint and format.

**Acceptance Criteria:**

- [ ] Screen 2 lists all current meal ingredients and quantities.
- [ ] Toggle interaction flips each item between pantry-owned and need-to-buy states.
- [ ] Toggle defaults match the source meal data on first load and after meal regeneration.
- [ ] Back navigation to Screen 1 works consistently.
- [ ] Code follows project conventions.

**Manual Testing:** Toggle multiple ingredients on fallback and generated meals, then leave and re-enter Screen 2 to verify state consistency.

---

### Phase 3: Summary Math, Budget Bar, and Contextual Ria Message

**Objective:** Add Phase 2 intelligence layer: buy-count summary, estimated cheapest total, budget framing, and Ria pantry message.

**Files to Modify/Create:**

- `src/screens/PantryCheckScreen.jsx`: Add summary math, budget display, and contextual Ria bubble placement.
- `src/components/BudgetBar.jsx`: Reuse existing API, adjust defaults only if needed for consistent currency formatting.
- `src/components/RiaBubble.jsx`: Reuse existing API with meal-specific message text.
- `src/data/constants.js`: Consume `userBudget` and platform keys for computation.

**Steps:**

1. Compute `ingredientsToBuy` from current pantry selection state rather than original ingredient values.
2. Calculate estimated buy total using the cheapest available platform price per buy-item.
3. Render summary text in codex format: count of items to buy plus estimated rupee total.
4. Show `BudgetBar` at top of Screen 2 and `RiaBubble` with `mealData.riaMessages.pantryCheck` with a subtle fade-in.
5. Ensure totals and counts update instantly as toggles change.
6. Lint and format.

**Acceptance Criteria:**

- [ ] Summary count and estimated cost always match current toggle state.
- [ ] Budget bar renders with `₹2,340 / ₹5,000` context from constants.
- [ ] Ria bubble text is sourced from `mealData.riaMessages.pantryCheck`, not hardcoded.
- [ ] Screen 2 behaves correctly regardless of fallback or API-generated meal source.
- [ ] Code follows project conventions.

**Manual Testing:** Toggle items repeatedly and confirm summary, budget context, and Ria message behavior remain correct and responsive.

---

### Phase 4: Motion Transitions, Polish, and Regression Verification

**Objective:** Add codex-consistent motion between screens and complete Phase 2 stabilization without leaking Phase 3 features.

**Files to Modify/Create:**

- `src/App.jsx`: Wrap screen rendering with `AnimatePresence`-style logic using `motion/react` for slide-left/slide-right navigation.
- `src/screens/PantryCheckScreen.jsx`: Apply entry animation timing aligned with existing UI pacing.
- `src/index.css`: Final spacing, sticky footer, and overflow tuning for mobile frame behavior.

**Steps:**

1. Implement directional screen transitions (forward left, backward right) between Screen 1 and Screen 2.
2. Add fade/slide entrance for the Ria bubble to match codex interaction pattern.
3. Verify no layout collisions with bottom nav, sticky CTA area, and safe-area insets.
4. Run lint/build and perform final Phase 2 regression pass on Screen 1 and Screen 2 interactions.
5. Lint and format.

**Acceptance Criteria:**

- [ ] Forward navigation animates as slide-left and back navigation animates as slide-right.
- [ ] Ria bubble appears with smooth fade/raise animation on Screen 2.
- [ ] Sticky controls and bottom nav remain usable on mobile-height viewports.
- [ ] No regressions in Phase 1 meal generation UX.
- [ ] Code follows project conventions.

**Manual Testing:** Run full flow Screen 1 -> Screen 2 -> Screen 1 with multiple toggles and at least one regenerated meal; verify transitions and layout on mobile-size viewport.

## Open Questions

1. How should pantry toggle changes be represented after the user edits Screen 2?
   - **Option A:** Mutate `mealData.ingredients[].inPantry` directly.
   - **Option B:** Keep a separate `pantrySelections` state keyed by ingredient id.
   - **Recommendation:** Option B, because it avoids mutating source meal payload and cleanly supports future compare-price filtering and reset behavior.

2. How should estimated cost be calculated in Phase 2 before platform selection exists?
   - **Option A:** Use cheapest platform per ingredient.
   - **Option B:** Use one fixed default platform (for example Blinkit only).
   - **Recommendation:** Option A, because codex Phase 2 explicitly calls for estimated total from the cheapest available price per missing ingredient.

## Risks & Mitigation

- **Risk:** Pantry state becomes stale after generating a new meal on Screen 1.
  - **Mitigation:** Reinitialize pantry selection state whenever ingredient identity list changes.

- **Risk:** Transition implementation conflicts with current `motion` dependency naming (not `framer-motion`).
  - **Mitigation:** Use repository-standard imports from `motion/react` and validate build immediately after animation wiring.

- **Risk:** Cost math errors when ingredient pricing objects are malformed or incomplete.
  - **Mitigation:** Guard price reads defensively and skip invalid prices from cheapest-price calculations.

- **Risk:** Sticky CTA and bottom nav overlap on smaller viewports.
  - **Mitigation:** Reuse existing safe-area spacing conventions and verify on narrow/mobile-height viewport.

## Success Criteria

- [ ] Screen 2 Pantry Check is reachable from Screen 1 and supports back navigation.
- [ ] Ingredient toggles are editable, stateful, and sourced from current meal data.
- [ ] Buy-count and estimated rupee total update accurately from user toggle changes.
- [ ] Budget bar and pantry-specific Ria bubble appear correctly on Screen 2.
- [ ] Screen transitions are smooth and Phase 1 functionality remains stable.
- [ ] All Phase 2 scope items from codex are complete without introducing Phase 3 behavior.
