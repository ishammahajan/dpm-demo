# Plan: HealthifyCart Phase 6 Multi-Day Meal Planning + Custom Input

**Created:** 2026-03-20
**Status:** Ready for Implementation
**Contract:** None - planned from raw request

## Summary

This phase upgrades Screen 1 from a single-meal view to a multi-day planning experience (3-7 days) while preserving the existing downstream grocery flow based on one aggregated ingredient list. The generation pipeline will be updated so AI returns `days` plus a deduplicated, quantity-combined `ingredients` list, with fallback data expanded to a 3-day offline-safe plan. UI changes add a day-range slider, expandable daily cards, and a `+` custom preference chip that opens a one-line generate input. The implementation keeps App-level orchestration, fallback-first behavior, and current pantry/price/order screens focused on aggregated ingredients.

## Context & Analysis

**Relevant Files:**
- `src/App.jsx`: Owns meal generation requests, screen routing, and meal state; needs new day-count/custom-input orchestration and dynamic CTA label wiring.
- `src/screens/MealPlanScreen.jsx`: Screen 1 entry; currently renders quick picker + single `MealCard`, and needs slider, multi-day overview, expand/collapse behavior, and custom input entry point.
- `src/components/MealTypePicker.jsx`: Existing quick-pick pills; best insertion point for the `+` circular chip.
- `src/components/MealCard.jsx`: Single-meal card currently used on Screen 1; may be replaced or reduced in favor of day cards.
- `src/components/IngredientPreview.jsx`: Already consumes aggregated `mealData.ingredients`; should continue unchanged except contextual labels if needed.
- `src/api/generateMeal.js`: Contains system prompt, JSON schema, and request payload; requires N-day prompt/schema update and function signature expansion.
- `src/utils/mealValidation.js`: Validates minimum AI payload structure; must support `days` schema and guard for aggregated ingredient list integrity.
- `src/data/fallbackMeal.js`: Must be converted to a 3-day fallback payload with pre-aggregated deduplicated ingredients.
- `src/screens/PantryCheckScreen.jsx`: Uses `mealData.meal.name` in copy; likely needs copy adjustment to multi-day plan phrasing.
- `src/screens/PriceCompareScreen.jsx`: Uses `mealData.meal.name` in copy; same compatibility adjustment for multi-day naming.
- `src/screens/OrderConfirmScreen.jsx`: Uses `mealData.meal.name` in copy; same compatibility adjustment.
- `src/index.css`: Primary styling surface for Screen 1 layout additions (slider, day cards, accordion states, custom input row, plus chip visuals).

**Key Functions/Classes:**
- `generateMealPlan` in `src/api/generateMeal.js`: Current single-argument generator, must accept day count and preference context.
- `hasMinimumMealStructure` in `src/utils/mealValidation.js`: Central parser gate before `setMealData`; must enforce the new contract.
- `App` in `src/App.jsx`: Source of truth for generation lifecycle (`latestRequestRef`, `isGenerating`, fallback handling) and data propagation.
- `handleQuickPick` in `src/App.jsx`: Existing regeneration path; should be generalized so quick picks and custom input share one request flow.
- `MealPlanScreen` in `src/screens/MealPlanScreen.jsx`: Should become the multi-day planner view and emit slider/custom actions.
- `MealTypePicker` in `src/components/MealTypePicker.jsx`: Should render the `+` add-custom affordance at row end.

**Patterns & Conventions:**
- Keep generation/state orchestration in `App.jsx` unless a strong reason exists.
- Preserve fallback-only behavior when `VITE_OPENROUTER_KEY` is absent.
- Keep downstream purchase flow data-driven from `mealData.ingredients` and avoid hardcoded ingredient literals.
- Reuse existing motion and mobile-frame-first UI patterns.
- Maintain resilient validation-first parsing (`generateMeal.js` -> `mealValidation.js` -> `App.jsx`).

**Dependencies:**
- `react` 19 for state/effect orchestration across slider/input interactions.
- `motion` v12 for existing animation conventions (optional for day-card expand/collapse).
- `lucide-react` for any added icons in plus chip / day-card toggles.
- No automated test harness is configured; confidence gates are `pnpm lint`, `pnpm build`, and targeted manual checks.

## Implementation Phases

### Phase 1: Expand AI Contract to Multi-Day Payload

**Objective:** Update generation prompt/schema and parsing contract to support `days` + deduplicated aggregated ingredients.

**Files to Modify/Create:**
- `src/api/generateMeal.js`: Update system prompt rules, JSON schema, request message construction, and function parameters for day count.
- `src/utils/mealValidation.js`: Validate `days` array shape and aggregated ingredient requirements while keeping swap/pricing guards.

**Steps:**
1. Update `SYSTEM_PROMPT` to request N distinct day meals, one combined deduplicated ingredient list, pantry flags, one swap on the most expensive buyable ingredient, and multi-day-aware Ria messaging.
2. Replace schema text so payload contract includes `days: [{ day, meal: {...} }]` and a single aggregated `ingredients` array.
3. Expand `generateMealPlan` signature to accept day count and preference input, and construct user prompt with explicit day count context.
4. Update `hasMinimumMealStructure` to require non-empty `days` array (3-7 at generation time), valid per-day meal structure, and ingredient/ria message integrity.
5. Keep parse fallback paths (`stripMarkdownFences`, JSON extraction) unchanged to preserve robustness.
6. Lint and format.

**Acceptance Criteria:**
- [ ] Generator accepts day-count input and prompts model for N-day output.
- [ ] Schema contract explicitly includes `days` and aggregated `ingredients`.
- [ ] Validation accepts correctly shaped multi-day payloads and rejects malformed responses.
- [ ] Existing swap/prices/ria validation guarantees remain intact.
- [ ] Code follows project conventions.

**Manual Testing:** Verify generated payloads contain exactly N day entries and one shared aggregated ingredient list that passes validation.

---

### Phase 2: Migrate Fallback Data to 3-Day Aggregated Plan

**Objective:** Ensure offline/API-failure flow now reflects the new multi-day contract.

**Files to Modify/Create:**
- `src/data/fallbackMeal.js`: Replace single-meal fallback with 3-day `days` plan and pre-aggregated deduplicated ingredient list.

**Steps:**
1. Preserve original Paneer Tikka meal as Day 1 and add two additional hardcoded Day 2/Day 3 meals with complete macro/tag detail.
2. Build one deduplicated ingredient list with realistic combined quantities across all 3 days.
3. Keep pantry staple markings and one swap suggestion on the most expensive buyable ingredient.
4. Update Ria messages so pantry copy references multi-day aggregation behavior.
5. Ensure fallback object shape matches new validator and app consumption.
6. Lint and format.

**Acceptance Criteria:**
- [ ] Fallback payload has a 3-item `days` array.
- [ ] Fallback `ingredients` list is deduplicated and quantity-aggregated.
- [ ] Exactly one valid swap object exists on the intended buyable ingredient.
- [ ] Ria pantry message references multi-day context.
- [ ] Code follows project conventions.

**Manual Testing:** Simulate failed generation and confirm fallback renders as a 3-day plan with usable aggregated ingredients.

---

### Phase 3: App-Level Multi-Day Generation State and Trigger Flow

**Objective:** Introduce day-count state and shared generation pathway for quick picks, slider changes, and custom text.

**Files to Modify/Create:**
- `src/App.jsx`: Add selected day count state, custom preference generation handler, updated `generateMealPlan` calls, and Screen 1 props.

**Steps:**
1. Add app state for selected planning days (default 3, bounded 3-7) and expose it to Screen 1.
2. Refactor current quick-pick generation into a shared async request helper that receives `{ preference, dayCount }`.
3. Wire slider changes to trigger regeneration via the shared helper, while preventing stale-request races using `latestRequestRef`.
4. Add custom-preference submission handler that routes through the same generation path and loading/toast behavior.
5. Update Screen 1 CTA label prop to `Get Ingredients for [N] Days`.
6. Keep fallback-only mode behavior explicit (no network call, user feedback preserved).
7. Lint and format.

**Acceptance Criteria:**
- [ ] Day slider value is represented in App state and passed to Screen 1.
- [ ] Slider-driven regeneration triggers API request in key-enabled mode.
- [ ] Quick picks and custom input share a single reliable generation pipeline.
- [ ] CTA label updates with selected day count.
- [ ] Existing downstream state reset behavior after new meal data remains correct.
- [ ] Code follows project conventions.

**Manual Testing:** Change day count repeatedly and verify final rendered plan matches latest selection without stale overwrite.

---

### Phase 4: Screen 1 UI Redesign for Multi-Day Plan and Custom Input

**Objective:** Replace single-meal card UX with slider + expandable day cards + `+` custom preference entry.

**Files to Modify/Create:**
- `src/screens/MealPlanScreen.jsx`: Render day slider, selected-day label, scrollable day overview cards, and custom input row.
- `src/components/MealTypePicker.jsx`: Append `+` circular chip at the end of quick-pick pills.
- `src/components/MealCard.jsx`: Remove or repurpose single-meal dependency as needed for the new Screen 1 composition.
- `src/index.css`: Add/adjust styles for slider track/thumb, day-card accordion states, scroll area, plus chip, and custom input generate bar.

**Steps:**
1. Add horizontal range slider UI (3-7) with explicit text like `Plan for 5 days` bound to App-provided value.
2. Replace single `MealCard` section with a compact list of day cards (day label + meal name + calories) collapsed by default.
3. Implement per-day expand/collapse to reveal macros and ingredient snippets for that day.
4. Extend meal-type row with a trailing `+` chip that toggles a one-line custom preference input with `Generate` button.
5. Ensure custom input is styled as a search-like bar (not chat), keyboard accessible, and disabled while generating.
6. Keep ingredient preview bound to aggregated `mealData.ingredients`.
7. Lint and format.

**Acceptance Criteria:**
- [ ] Screen 1 shows a functional 3-7 day slider with live selected-day text.
- [ ] Daily overview shows exactly N cards and supports expand/collapse details.
- [ ] `+` chip opens custom text input and submit control in-line.
- [ ] Custom submission triggers generation and reflects loading/disabled states.
- [ ] Screen remains usable on mobile-frame viewport without layout overflow issues.
- [ ] Code follows project conventions.

**Manual Testing:** Validate 3-day and 7-day views on Screen 1, card expansion behavior, and custom preference generation flow.

---

### Phase 5: Downstream Compatibility Copy and Reliability Sweep

**Objective:** Keep Screens 2-4 stable with the new meal contract and verify deduplicated ingredient purchasing flow end-to-end.

**Files to Modify/Create:**
- `src/screens/PantryCheckScreen.jsx`: Update copy to multi-day wording if `mealData.meal` is no longer canonical.
- `src/screens/PriceCompareScreen.jsx`: Same compatibility adjustment for multi-day plan phrasing.
- `src/screens/OrderConfirmScreen.jsx`: Same compatibility adjustment for confirmation wording.
- `src/App.jsx`: Minor glue updates if shared plan title helper is introduced.

**Steps:**
1. Remove assumptions that top-level `mealData.meal.name` always exists, and derive human-readable plan label from `days` safely.
2. Ensure pantry/price/order flows continue to use `mealData.ingredients` only for purchase logic.
3. Confirm deduplicated aggregated ingredients do not create duplicate buy rows in Screen 2/3.
4. Run lint/build and perform manual verification checklist for slider, custom input, dedupe visibility, fallback behavior, and CTA text.
5. Address any final regression surfaced by this sweep.
6. Lint and format.

**Acceptance Criteria:**
- [ ] Screens 2-4 render sensible copy with multi-day payloads.
- [ ] Pantry/price/order math remains correct with aggregated ingredient list.
- [ ] No duplicate ingredient rows appear when plan is deduplicated.
- [ ] `pnpm lint` passes.
- [ ] `pnpm build` passes.
- [ ] Code follows project conventions.

**Manual Testing:** Complete one successful key-enabled generation and one fallback run, then walk through all 4 screens to confirm totals, swap, and copy integrity.

## Open Questions

1. Should slider-triggered regeneration fire on every thumb move or after interaction settles?
   - **Option A:** Fire on every `onChange` update.
   - **Option B:** Fire on interaction commit (or short debounce) to avoid burst API calls.
   - **Recommendation:** Option B, because it preserves responsiveness while avoiding accidental request storms when users drag quickly.

2. Should top-level `mealData.meal` be retained as a compatibility alias?
   - **Option A:** Keep `meal` as Day 1 alias to reduce downstream refactors.
   - **Option B:** Remove `meal` usage and make screens derive copy from `days`.
   - **Recommendation:** Option B to align the new contract cleanly, with small copy-helper updates in Screens 2-4.

## Risks & Mitigation

- **Risk:** Increased API calls from slider interaction could cause rate-limit or stale-response UX.
  - **Mitigation:** Use request coalescing/debounce and keep `latestRequestRef` race protection.

- **Risk:** AI may return non-deduplicated ingredient lists despite prompt instructions.
  - **Mitigation:** Add validator checks for structural integrity and optionally reject obvious duplicates by normalized name/id.

- **Risk:** Contract migration can break Screens 2-4 copy paths that assume `mealData.meal`.
  - **Mitigation:** Add safe multi-day label derivation and update copy to plan-centric wording.

- **Risk:** New Screen 1 UI density (slider + cards + input) may overflow mobile frame.
  - **Mitigation:** Keep compact card heights, scrollable sections, and test at 3 and 7 day extremes.

- **Risk:** Fallback mode could drift from API schema and fail validation.
  - **Mitigation:** Keep fallback payload in exact schema parity and validate through existing parser path.

## Success Criteria

- [ ] Screen 1 supports selecting 3-7 days and displays `Plan for N days`.
- [ ] Screen 1 renders N expandable day cards with day name, meal, calories, and expandable macro/ingredient detail.
- [ ] `+` chip opens a single-line custom preference input and generates a matching multi-day plan.
- [ ] Generator returns and app consumes `days` + deduplicated aggregated `ingredients`.
- [ ] Fallback mode loads a valid 3-day plan with aggregated ingredients when API is unavailable.
- [ ] CTA text updates to `Get Ingredients for N Days`.
- [ ] Downstream pantry/price/order flows continue to operate correctly on aggregated ingredients.
- [ ] Lint/build checks pass and manual verification checklist is satisfied.