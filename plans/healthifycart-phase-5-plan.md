# Plan: HealthifyCart Codex Phase 5 Polish and Presentation Mode

**Created:** 2026-03-18
**Status:** Ready for Implementation
**Contract:** None — planned from raw request and HEALTHIFYCART_DEMO_CODEX.md

## Summary

This plan implements Codex Phase 5 by adding a reliable presentation mode that auto-plays the full 4-screen journey with timed annotations, while preserving full manual interactivity. The implementation builds on the current completed flow in App and screens, introducing timer-orchestrated demo state and polish adjustments without changing core business logic or fallback reliability. It also includes UX refinement for transitions and interaction feedback, plus a structured manual validation pass for projector-readability and live-demo stability.

## Context & Analysis

**Relevant Files:**

- `src/App.jsx`: Central orchestration point for routing, transitions, pantry/cart state, and order timers; will host presentation-mode state machine and timers.
- `src/screens/MealPlanScreen.jsx`: Screen 1 entry point; will expose a Start Demo trigger in addition to existing Get Ingredients CTA.
- `src/screens/PantryCheckScreen.jsx`: Screen 2 view where presentation mode must auto-progress without breaking pantry cost math.
- `src/screens/PriceCompareScreen.jsx`: Screen 3 view where demo mode must trigger swap behavior and cart confirmation using existing callback contracts.
- `src/screens/OrderConfirmScreen.jsx`: Screen 4 with loading/confetti/Ria sequence; presentation mode must coordinate with existing place-order lifecycle.
- `src/components/PrimaryCTA.jsx`: Existing primary action control; may be reused or extended for presentation-mode controls.
- `src/index.css`: Primary styling surface for micro-interactions, annotation banner, and consistency improvements.
- `src/components/ConfettiOverlay.jsx`: Existing celebration component; timing and visual behavior must remain smooth during auto-play.
- `src/data/constants.js`: Candidate home for stable presentation constants (step duration, annotation labels) if shared beyond App.

**Key Functions/Classes:**

- `App` in `src/App.jsx`: Owns screen navigation and should own presentation-mode lifecycle.
- `navigateToScreen` in `src/App.jsx`: Existing transition-aware routing helper to reuse for auto-advance.
- `handleConfirmCart` in `src/App.jsx`: Existing Screen 3 -> Screen 4 handoff path to call from demo automation.
- `handlePlaceOrder` in `src/App.jsx`: Existing order lifecycle trigger; demo mode should invoke this rather than duplicate logic.
- `MealPlanScreen` in `src/screens/MealPlanScreen.jsx`: Should surface Start Demo affordance and mode-state feedback.
- `OrderConfirmScreen` in `src/screens/OrderConfirmScreen.jsx`: Must remain source of truth for completion sequence visuals.

**Patterns & Conventions:**

- Keep feature state in `App.jsx` unless a clear shared abstraction is needed.
- Preserve fallback-first behavior when OpenRouter key is absent.
- Keep screen content data-driven from `mealData` and derived cart state; avoid hardcoded meal literals.
- Reuse existing `motion/react` transition style and current sticky-CTA layout language.
- Keep implementation mobile-frame-first and avoid adding tablet/desktop layout branches.

**Dependencies:**

- `react` 19 hooks (`useState`, `useEffect`, `useMemo`, `useRef`, `useCallback`) for orchestration.
- `motion` (`motion/react`) for banner entrance and existing screen animations.
- `lucide-react` for lightweight icon support in any new demo status affordances.
- No automated test framework currently configured; lint/build/manual checks are required confidence gates.

## Implementation Phases

### Phase 1: Add Presentation-Mode Orchestration in App

**Objective:** Introduce a deterministic auto-play state model in App that can run the full demo path without replacing manual controls.

**Files to Modify/Create:**

- `src/App.jsx`: Add presentation-mode state, timer refs, start/stop handlers, step sequencing, and cleanup logic.
- `src/data/constants.js`: Optionally add presentation timing and annotation constants if reused across components.

**Steps:**

1. Define presentation-mode state in App (active flag, current demo step index, annotation text/state, and demo progress metadata).
2. Add dedicated presentation timer management separate from existing order lifecycle timers, with robust cleanup on mode exit and unmount.
3. Implement Start Demo handler that normalizes downstream state for a reproducible walkthrough baseline and routes to Screen 1 start state.
4. Add auto-advance sequencing to move through Screen 1 -> Screen 2 -> Screen 3 -> Screen 4 on roughly 5-second intervals.
5. Ensure presentation mode exits cleanly after completion or user interruption, returning control to normal manual flow.
6. Lint and format.

**Acceptance Criteria:**

- [ ] Presentation mode can be toggled on from Screen 1 and runs without manual clicks.
- [ ] Screen routing in auto-play follows the intended sequence and timing.
- [ ] Timers are cleaned up on navigation changes, mode cancellation, and component unmount.
- [ ] Manual flow still works exactly as before when presentation mode is off.
- [ ] Code follows project conventions.

**Manual Testing:** Verify that starting and canceling demo mode repeatedly does not leave stale timers or unexpected auto-navigation.

---

### Phase 2: Build Start Demo Entry UI and Annotation Banner

**Objective:** Add visible presentation controls and contextual explanation banners that narrate each step during auto-play.

**Files to Modify/Create:**

- `src/screens/MealPlanScreen.jsx`: Add Start Demo trigger and presentation-mode status affordance.
- `src/App.jsx`: Pass props for demo control and annotation content into active screen shell.
- `src/index.css`: Add annotation banner styling/animation and Start Demo control polish.
- `src/components/PrimaryCTA.jsx`: Extend if needed to support style variants without duplicating button markup.

**Steps:**

1. Add a Start Demo control on Screen 1 that is visually secondary to the primary purchase-flow CTA.
2. Create a top annotation banner that appears during presentation mode and updates per step narrative.
3. Ensure annotation copy reflects codex storyline (pantry gap, price compare, swap intelligence, confirmation payoff).
4. Add accessible announcements (`aria-live`) for annotation changes and demo status updates.
5. Keep banner non-blocking so existing interactions remain usable if user takes over manually.
6. Lint and format.

**Acceptance Criteria:**

- [ ] Screen 1 has a clear Start Demo control.
- [ ] Annotation banner appears only during presentation mode and updates with each phase of the flow.
- [ ] Banner and controls do not obscure primary CTAs or break scrolling.
- [ ] Accessibility semantics for status updates are present.
- [ ] Code follows project conventions.

**Manual Testing:** Validate annotation copy timing and readability on both small laptop viewport and full-screen projector-style browser usage.

---

### Phase 3: Wire Automated Step Actions Across Screens

**Objective:** Ensure presentation mode not only navigates screens, but also performs required in-screen actions (swap, confirm cart, place order) to demonstrate end-to-end value.

**Files to Modify/Create:**

- `src/App.jsx`: Add step-action handlers that invoke existing callbacks (`handleSwapDecision`, `handleConfirmCart`, `handlePlaceOrder`) safely.
- `src/screens/PriceCompareScreen.jsx`: Confirm callback payloads remain stable when triggered by automation.
- `src/screens/OrderConfirmScreen.jsx`: Ensure visual sequence remains deterministic when action is triggered automatically.

**Steps:**

1. Implement screen-specific auto-actions tied to each demo step rather than only route changes.
2. On Price Compare step, auto-apply available swap (if present) and trigger cart confirmation through existing flow contract.
3. On Order Confirmation step, trigger place-order action and allow full loading -> confetti -> Ria sequence to complete.
4. Guard against empty-cart or edge states by failing gracefully and exiting demo mode with an informational toast/status.
5. Ensure user manual interactions during demo mode pause or stop automation predictably.
6. Lint and format.

**Acceptance Criteria:**

- [ ] Presentation mode reaches Screen 4 with a valid confirmed cart.
- [ ] Swap and confirm actions execute via existing business logic paths, not duplicate implementations.
- [ ] Place-order sequence displays loading, confetti, and Ria message in expected order during auto-play.
- [ ] Manual override behavior is predictable and does not corrupt state.
- [ ] Code follows project conventions.

**Manual Testing:** Run auto-play with fallback meal and verify totals/savings/order states match the same path when executed manually.

---

### Phase 4: UI Polish and Interaction Consistency Pass

**Objective:** Apply final animation/interaction polish requested in Phase 5 without introducing new product features.

**Files to Modify/Create:**

- `src/index.css`: Refine transition timing, hover/tap/active states, and highlight pulse treatment.
- `src/components/PlatformPrice.jsx`: Add class/state hooks if needed for animated cheapest-price emphasis.
- `src/components/IngredientCard.jsx`: Improve toggle motion clarity while preserving current semantics.
- `src/components/SwapCard.jsx`: Refine accept/reject interaction feedback and visual state continuity.
- `src/components/PrimaryCTA.jsx`: Ensure consistent tactile feedback for all primary actions.

**Steps:**

1. Normalize animation timings so screen transitions and card-level reveals feel coherent.
2. Add subtle tap/active feedback for buttons and toggles that currently only have hover/focus states.
3. Add a restrained pulse or emphasis for cheapest-price highlights without creating visual noise.
4. Validate that confetti and motion effects remain smooth on typical demo hardware.
5. Verify visual consistency with codex palette and typography intent across all screens.
6. Lint and format.

**Acceptance Criteria:**

- [ ] Transition and interaction polish is consistent across all 4 screens.
- [ ] Cheapest-price emphasis is visible but non-distracting.
- [ ] No visual regressions in existing pantry/swap/order flows.
- [ ] UI remains responsive and readable at 100% and 150% browser zoom.
- [ ] Code follows project conventions.

**Manual Testing:** Compare manual flow before/after polish and confirm no interaction dead zones or animation jank.

---

### Phase 5: Demo Reliability Sweep and Handoff Checks

**Objective:** Validate manual mode and presentation mode reliability for live faculty presentation usage.

**Files to Modify/Create:**

- `src/App.jsx`: Minor fixes discovered during reliability sweep.
- `src/index.css`: Minor visual adjustments discovered during projector/zoom checks.
- `plans/healthifycart-phase-5-phase-5-complete.md`: Phase completion artifact after implementation/review cycle.

**Steps:**

1. Run lint and production build to catch integration regressions.
2. Execute at least five full walkthroughs: manual flow and presentation mode alternated.
3. Validate fallback-only operation with API key absent and ensure Start Demo still functions.
4. Confirm full loop timing remains presentation-friendly and under target narrative duration.
5. Address any race-condition or visual defects found in repeated runs.
6. Lint and format.

**Acceptance Criteria:**

- [ ] `pnpm lint` passes.
- [ ] `pnpm build` passes.
- [ ] Both manual and presentation modes complete end-to-end without errors.
- [ ] Fallback-only mode remains fully functional.
- [ ] Code follows project conventions.

**Manual Testing:** Validate two full runs each for fallback mode and generated-meal mode, plus one interruption test where user exits demo mode mid-run.

## Open Questions

1. What should happen if the user interacts manually while presentation mode is auto-playing?
   - **Option A:** Immediately stop presentation mode and hand control to user.
   - **Option B:** Ignore manual interactions until auto-play ends.
   - **Recommendation:** Option A for predictability and safer live-demo recovery.

2. Should presentation mode auto-generate a new meal before starting narration?
   - **Option A:** Keep the current meal to avoid network dependency and keep startup instant.
   - **Option B:** Force a fresh generation for stronger “live AI” effect.
   - **Recommendation:** Option A by default, with optional manual quick-pick beforehand for dynamic demos.

3. Should “5 seconds per screen” be strict or adaptive to Screen 4 completion animations?
   - **Option A:** Strict 5 seconds each step.
   - **Option B:** Base 5 seconds, with Screen 4 extended slightly to let confetti and Ria confirmation finish.
   - **Recommendation:** Option B for clearer narrative payoff and less rushed confirmation visuals.

## Risks & Mitigation

- **Risk:** Timer conflicts between presentation mode and existing order lifecycle timers can cause double transitions.
  - **Mitigation:** Isolate timer refs by concern and centralize cleanup in App on every mode/screen transition.

- **Risk:** Auto-play may fail if user pantry selections produce an empty buy list.
  - **Mitigation:** Normalize downstream state at demo start to codex-consistent defaults before sequencing.

- **Risk:** Annotation/banner overlays may reduce usable viewport on small devices.
  - **Mitigation:** Keep banner compact, sticky-safe, and test at mobile and projector zoom levels.

- **Risk:** Over-polishing animations can reduce performance on lower-power laptops.
  - **Mitigation:** Prefer transform/opacity-only transitions and keep effect durations short.

- **Risk:** Presentation mode introduces regressions in manual flow.
  - **Mitigation:** Add explicit manual regression checklist and alternate-run validation (manual/demo/manual).

## Success Criteria

- [ ] Start Demo launches an auto-play walkthrough with clear annotation messaging.
- [ ] Auto-play successfully demonstrates pantry check, price compare, swap, and order confirmation sequence.
- [ ] Manual interaction mode remains fully intact and can take over at any point.
- [ ] Visual polish is consistent and stable across all screens.
- [ ] Fallback-only mode still supports full manual and presentation walkthroughs.
- [ ] Lint/build and repeated flow validations pass without blocking defects.