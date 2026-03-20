# Plan: HealthifyCart Phase 7 Onboarding Flow + HealthifyMe Home Screen

**Created:** 2026-03-21
**Status:** Ready for Implementation
**Contract:** None - planned from raw request

## Summary

This phase introduces a launch-first Home experience that visually mirrors the real HealthifyMe app and funnels users into a multi-step onboarding questionnaire before meal generation. The onboarding collects dietary preference, calorie target, macro priority, plan duration, and monthly grocery budget, then triggers AI generation with all preferences embedded in the user message. App orchestration will shift to a gated flow (`hasOnboarded`) so Home appears first, then existing Screen 1-4 flow remains intact after onboarding completes. Budget presentation across downstream screens will be driven by onboarding preferences (with spent amount still fixed for demo), while Screen 1 keeps meal type pills and custom regenerate input but no longer exposes the day slider.

## Context & Analysis

**Relevant Files:**
- `src/App.jsx`: Central state machine and screen router; will add onboarding gate state, preference state, home/onboarding transitions, and generation outcomes.
- `src/screens/MealPlanScreen.jsx`: Must remove day-duration slider UI while preserving quick picks and custom preference generation.
- `src/screens/PantryCheckScreen.jsx`: Uses hardcoded budget constant; should receive dynamic monthly budget limit from App.
- `src/screens/PriceCompareScreen.jsx`: Uses hardcoded budget constant; should receive dynamic monthly budget limit from App.
- `src/screens/OrderConfirmScreen.jsx`: Uses hardcoded budget constant; should receive dynamic monthly budget limit from App.
- `src/components/BottomNav.jsx`: Currently 4 static tabs; needs a home variant with 5 tabs (Home, Snap, +, Plans, Streaks) and click handler for Plans.
- `src/api/generateMeal.js`: Builds user prompt from `preference + dayCount`; must support full onboarding preference payload and richer user message.
- `src/data/constants.js`: Currently stores `userBudget.monthlyLimit`; should keep stable defaults (currency, spentSoFar) while monthly limit becomes user-driven.
- `src/index.css`: Needs new HomeScreen and onboarding styles plus removal/cleanup of Screen 1 day-slider styles where no longer used.
- `src/components/RiaBubble.jsx`: Reusable avatar/message pattern for loading state on final onboarding submit.
- `src/data/fallbackMeal.js`: Existing fallback payload remains source of truth for onboarding failure and fallback-only mode.

**Key Functions/Classes:**
- `App` in `src/App.jsx`: Owns `currentScreen`, `mealData`, generation lifecycle, and must now own onboarding completion + user preferences.
- `runMealGeneration` in `src/App.jsx`: Shared generation path that should be extended to accept structured preference context and fallback behavior for onboarding completion.
- `generateMealPlan` and `buildUserMessage` in `src/api/generateMeal.js`: Must compose the full natural-language generation instruction from onboarding inputs.
- `BudgetBar` consumers in Screen 2/3/4: Must use runtime budget limit from preferences instead of static monthly limit.
- `MealPlanScreen` handlers (`onQuickPick`, `onCustomGenerate`): Must continue to regenerate plans after onboarding without day slider controls.

**Patterns & Conventions:**
- Keep flow state in `src/App.jsx`; avoid adding external state libraries.
- Preserve fallback-first behavior when API key is missing or request fails.
- Keep aggregated ingredient flow unchanged for pantry/price/order screens.
- Keep static-only behavior for decorative UI (tracker rows and non-home/non-plans nav icons).
- Maintain mobile-frame-first layout and existing motion conventions.

**Dependencies:**
- `react` 19 for state orchestration and conditional rendering.
- `motion` v12 for screen transitions and onboarding loading animation.
- `lucide-react` for home/onboarding iconography and bottom-nav variants.
- No test harness exists; verification remains manual + `pnpm lint` and `pnpm build`.

## Implementation Phases

### Phase 1: Introduce Home-First App Flow and Preference Model

**Objective:** Establish state and routing primitives for Home -> Onboarding -> Existing Screen 1 flow.

**Files to Modify/Create:**
- `src/App.jsx`: Add `hasOnboarded`, `userPreferences`, onboarding status state, and screen key updates.
- `src/utils` (new helper module, if needed): Normalize preference payload and budget parsing in one place.

**Steps:**
1. Add `userPreferences` state object with defaults covering dietary preference, calories, macro priority, duration days, and monthly budget.
2. Add `hasOnboarded` boolean defaulting to `false` and use it to gate initial render to Home flow.
3. Extend screen routing to include Home and onboarding states without breaking existing Screen 1-4 order transitions.
4. Ensure post-order `Back to Plan` always routes to Screen 1 and never back to Home.
5. Keep fallback meal data as initial data source so onboarding completion can always land on a valid plan.
6. Lint and format.

**Acceptance Criteria:**
- [ ] App launches into Home-first path when `hasOnboarded` is `false`.
- [ ] `userPreferences` captures all onboarding fields with safe defaults.
- [ ] Existing Screen 1-4 flow remains reachable after onboarding.
- [ ] Back-to-plan behavior from Screen 4 returns to Screen 1.
- [ ] Code follows project conventions.

**Manual Testing:** Verify fresh load opens Home path, and after onboarding completion the user remains in Screen 1-4 loop.

---

### Phase 2: Build HealthifyMe-Style HomeScreen UI

**Objective:** Create a visually authentic Home screen with static tracker content and primary meal-plan CTA.

**Files to Modify/Create:**
- `src/screens/HomeScreen.jsx` (new): Home layout including branded header card, tracker list, CTA card, and local/static copy.
- `src/components/BottomNav.jsx`: Add a home-specific 5-item variant and click handling for `Plans`.
- `src/styles/theme.js`: Add/adjust nav item metadata to support Home, Snap, center FAB, Plans, Streaks labels.
- `src/index.css`: Add Home screen styling (header gradient, tracker rows, CTA card prominence, bottom-nav treatment).
- `src/App.jsx`: Render `HomeScreen` and wire `Generate Meal Plan` + `Plans` tap actions to open onboarding.

**Steps:**
1. Create a new `HomeScreen` component with static tracker rows (`Track Food`, `Weight`, `Workout`, `Steps`, `Sleep`, `Water`) and non-functional row interactions.
2. Implement top visual section with avatar + premium/free-trial badge and promotional area aligned to HealthifyMe style.
3. Add a prominent lower CTA card (`Plan & Order Your Meals`) with button text `Generate Meal Plan ->`.
4. Update bottom nav to render 5 Home-style items; only `Plans` and CTA should trigger onboarding.
5. Keep `Snap`, center `+`, and `Streaks` non-functional as requested.
6. Lint and format.

**Acceptance Criteria:**
- [ ] Home screen appears on launch and visually matches requested structure.
- [ ] Tracker rows are static display-only.
- [ ] CTA card is prominent and launches onboarding.
- [ ] Home bottom nav has 5 items with only `Plans` actionable.
- [ ] Code follows project conventions.

**Manual Testing:** Verify Home rendering on desktop/mobile frame, and confirm only CTA and Plans trigger onboarding.

---

### Phase 3: Implement Multi-Step OnboardingFlow with Progress and Loading State

**Objective:** Build a guided 5-step questionnaire and final loading screen before generation.

**Files to Modify/Create:**
- `src/screens/OnboardingFlow.jsx` (new): Step renderer, chip/slider/input controls, progress dots, and submit callbacks.
- `src/index.css`: Onboarding styles for step cards, chip states, sliders/stepper, progress dots, and loading animation.
- `src/App.jsx`: Mount onboarding screen, pass state/update handlers, and control open/close transitions.

**Steps:**
1. Create onboarding steps for dietary preference, calorie target (1200-3000, default 1800), macro priority, duration (3-7), and monthly budget presets with custom option.
2. Implement single-step rendering with `Next` progression and 5-dot progress indicator.
3. Add per-step validation so required selections are made before continuing.
4. Add final `Generate My Plan` action and an in-flow loading state showing Ria avatar and animated `Ria is planning your meals...` message.
5. Ensure onboarding values are committed into `userPreferences` when generation starts.
6. Lint and format.

**Acceptance Criteria:**
- [ ] All 5 onboarding steps render and progress correctly.
- [ ] Inputs support chips/slider/custom budget entry as defined.
- [ ] Progress dots reflect current step.
- [ ] Final action shows loading state with Ria animation/message.
- [ ] Code follows project conventions.

**Manual Testing:** Complete onboarding with preset and custom budget scenarios and verify step validation/progress behavior.

---

### Phase 4: Wire Onboarding Preferences into AI Generation and Transition Logic

**Objective:** Ensure generation uses full preference context and routes to Screen 1 on success/failure.

**Files to Modify/Create:**
- `src/App.jsx`: Add onboarding submit handler that calls generation and transitions based on result.
- `src/api/generateMeal.js`: Extend input normalization and user message composition for full preference prompt.
- `src/components/Toast.jsx` or `src/App.jsx` toast usage: Reuse existing failure toast path for onboarding failures.

**Steps:**
1. Update generation input contract to accept structured preference fields (diet, calories, macro priority, duration, budget, plus optional quick-pick/custom overlays).
2. Build user prompt text that explicitly includes onboarding constraints (for example day count, diet type, calorie target, macro preference, monthly budget, realistic platform pricing).
3. On onboarding submit success, set generated meal data, set `hasOnboarded = true`, and route to Screen 1.
4. On onboarding submit failure (or key-missing fallback mode), set meal data to fallback payload, show toast, set `hasOnboarded = true`, and route to Screen 1.
5. Preserve current regenerate behavior from Screen 1 quick picks/custom input while anchoring day count to onboarding duration.
6. Lint and format.

**Acceptance Criteria:**
- [ ] `generateMealPlan` receives and uses all onboarding preferences in the prompt.
- [ ] Onboarding success transitions to Screen 1 with generated meal data.
- [ ] Onboarding failure transitions to Screen 1 with fallback meal data and toast.
- [ ] Fallback-only mode remains resilient when API key is absent.
- [ ] Code follows project conventions.

**Manual Testing:** Inspect request prompt payload and validate both success and forced-failure onboarding paths.

---

### Phase 5: Simplify Screen 1 for Post-Onboarding Regeneration

**Objective:** Remove day slider from Screen 1 while preserving meal-type and custom regeneration controls.

**Files to Modify/Create:**
- `src/screens/MealPlanScreen.jsx`: Remove duration slider controls and related callbacks.
- `src/App.jsx`: Remove `onDayCountChange` wiring and keep regeneration functions using stored onboarding day count.
- `src/index.css`: Remove or deprecate unused day-slider styles where no longer referenced.

**Steps:**
1. Remove day-count slider section from `MealPlanScreen` UI and any event handlers/props used only for slider interactions.
2. Keep meal type pills and `+` custom input generation behavior unchanged for post-onboarding regenerations.
3. Ensure Screen 1 copy no longer implies in-screen day tuning.
4. Keep primary CTA and day-card rendering intact with plan length determined by current meal data and onboarding preferences.
5. Lint and format.

**Acceptance Criteria:**
- [ ] Day slider is no longer visible on Screen 1.
- [ ] Meal type pills still regenerate plans.
- [ ] Custom `+` input still regenerates plans.
- [ ] No dead props/handlers remain from removed slider behavior.
- [ ] Code follows project conventions.

**Manual Testing:** From Screen 1, trigger quick-pick and custom regenerations and verify no duration slider is present.

---

### Phase 6: Move BudgetBar Inputs to Onboarding-Derived Budget

**Objective:** Replace hardcoded monthly budget limit usage with onboarding-selected budget across Screens 2-4.

**Files to Modify/Create:**
- `src/App.jsx`: Compute and pass `budgetLimit`, `spentSoFar`, and currency props downstream.
- `src/screens/PantryCheckScreen.jsx`: Consume budget props instead of `userBudget.monthlyLimit`.
- `src/screens/PriceCompareScreen.jsx`: Consume budget props instead of `userBudget.monthlyLimit`.
- `src/screens/OrderConfirmScreen.jsx`: Consume budget props instead of `userBudget.monthlyLimit`.
- `src/data/constants.js`: Keep stable defaults for currency/spent value and remove dependency on fixed monthly limit where appropriate.

**Steps:**
1. Add a derived budget object in App using `userPreferences.monthlyBudget` for limit and existing demo spent baseline (`2340`).
2. Pass budget props into Screen 2/3/4 and update budget math to use passed values.
3. Keep all displayed currency/savings/cart totals consistent with existing formatting.
4. Verify projected spend calculations remain mathematically correct when budget changes.
5. Lint and format.

**Acceptance Criteria:**
- [ ] Budget bar limit in Screens 2-4 reflects onboarding-selected budget.
- [ ] Spent-so-far remains fixed at demo value.
- [ ] Cart totals/savings/projected spend calculations remain correct.
- [ ] Code follows project conventions.

**Manual Testing:** Run onboarding with different budget presets and custom value, then verify budget bars and projections on Screen 2-4.

---

### Phase 7: Integration Sweep, Visual Polish, and Regression Checks

**Objective:** Validate full launch-to-order flow and ensure non-scope features remain static.

**Files to Modify/Create:**
- `src/App.jsx`: Final routing/state cleanup.
- `src/index.css`: Final responsive polish and animation tuning.
- `src/screens/HomeScreen.jsx` and `src/screens/OnboardingFlow.jsx`: Minor accessibility and copy refinements.

**Steps:**
1. Verify launch path: Home -> Onboarding -> Meal Plan -> Pantry -> Price Compare -> Order Confirm.
2. Confirm static-only behavior for tracker rows, Snap, center FAB, and Streaks.
3. Confirm no path returns users to Home after onboarding completion except full refresh.
4. Run `pnpm lint` and `pnpm build`, then resolve any introduced issues.
5. Perform targeted responsive checks for Home and onboarding layouts.

**Acceptance Criteria:**
- [ ] End-to-end flow behaves exactly as specified.
- [ ] Non-functional decorative controls remain non-functional.
- [ ] No onboarding re-entry path is introduced post-completion.
- [ ] `pnpm lint` passes.
- [ ] `pnpm build` passes.
- [ ] Code follows project conventions.

**Manual Testing:** Validate every verification bullet from the phase request, including success/failure generation paths and budget reflection.

## Open Questions

1. Should the global top bar (`AppTopBar`) remain visible on Home and onboarding screens?
   - **Option A:** Keep global top bar and place Home header below it.
   - **Option B:** Hide global top bar for Home/onboarding and let `HomeScreen` own the full top section.
   - **Recommendation:** Option B, because the requested screen should resemble the real HealthifyMe home layout without duplicate headers.

2. Should `Plans` bottom-nav tap open onboarding as an overlay on top of Home, or switch to a dedicated onboarding route/screen?
   - **Option A:** Overlay/modal onboarding from Home.
   - **Option B:** Dedicated onboarding screen key in App routing.
   - **Recommendation:** Option B for cleaner state transitions, simpler back/animation handling, and better parity with existing screen-router pattern.

3. During Screen 1 regeneration after onboarding, should quick-pick/custom prompts override onboarding diet/macro constraints or append to them?
   - **Option A:** Override baseline constraints with the new request text.
   - **Option B:** Append quick-pick/custom intent on top of onboarding baseline constraints.
   - **Recommendation:** Option B to keep output aligned with collected user profile while still allowing flexible meal-style changes.

## Risks & Mitigation

- **Risk:** New Home/onboarding entry states could break existing transition-direction assumptions in `SCREEN_ORDER`.
  - **Mitigation:** Add explicit ordering for Home/onboarding and use safe defaults when switching between pre- and post-onboarding segments.

- **Risk:** Prompt expansion for onboarding preferences could reduce model compliance with strict JSON schema.
  - **Mitigation:** Keep schema unchanged, keep instructions concise, and preserve current robust parse-and-validate pipeline.

- **Risk:** Budget parsing from custom input could produce invalid limits and break progress-bar math.
  - **Mitigation:** Normalize and clamp custom budget values in App before passing to screens.

- **Risk:** Removing Screen 1 day slider could leave dead state/event code paths.
  - **Mitigation:** Remove unused props/handlers and run lint/build to catch residual references.

- **Risk:** Home UI styling may diverge from current frame spacing/responsive constraints.
  - **Mitigation:** Reuse existing frame/container rhythm and add targeted mobile breakpoints in `src/index.css`.

## Success Criteria

- [ ] App launches to Home screen that resembles HealthifyMe and includes static tracker rows.
- [ ] `Generate Meal Plan` card and Home `Plans` nav both open onboarding.
- [ ] Onboarding supports all 5 steps and updates progress indicators correctly.
- [ ] Final onboarding action shows Ria loading state and triggers generation with all preferences.
- [ ] Success path lands on Screen 1 with generated meal data.
- [ ] Failure path lands on Screen 1 with fallback data and toast.
- [ ] Screen 1 no longer shows duration slider but still supports pills and `+` custom regenerate input.
- [ ] Budget bars in downstream screens reflect onboarding-selected monthly budget while spent-so-far remains demo-fixed.
- [ ] Non-scope items (trackers, Snap, center FAB, Streaks) remain non-functional.
- [ ] All phases complete and verified.