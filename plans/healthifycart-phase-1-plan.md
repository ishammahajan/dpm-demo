# Plan: HealthifyCart Phase 1 Foundation, Meal Plan Screen, and API Layer

**Created:** 2026-03-18
**Status:** Ready for Implementation
**Contract:** None — planned from raw request and codex in HEALTHIFYCART_DEMO_CODEX.md

## Summary

This plan implements only Phase 1 of the codex, with a strict split between human responsibilities and AI responsibilities. Human work is limited to repository/bootstrap initialization and dependency installation, while AI handles all application code, structure, UI, data models, and integration logic. The implementation prioritizes instant fallback rendering, dynamic meal regeneration via OpenRouter, and a polished single-screen mobile demo shell that is presentation-ready. The outcome is a stable Screen 1 experience that can later plug into Phases 2 to 5 without refactoring core state shape.

## Context & Analysis

**Relevant Files:**

- `HEALTHIFYCART_DEMO_CODEX.md`: Authoritative requirements for product behavior, UI styling, data schema, and Phase 1 scope.
- `plans/healthifycart-phase-1-plan.md`: Execution plan for the conductor/implementer workflow.

**Key Functions/Classes:**

- `generateMealPlan` in `src/api/generateMeal.js`: OpenRouter request, parsing, and minimal validation gate for dynamic meal updates.
- `App` in `src/App.jsx`: Root Phase 1 state owner for `mealData`, `isGenerating`, toast state, and quick-picker request handling.
- `MealPlanScreen` in `src/screens/MealPlanScreen.jsx`: Main presentation screen for meal summary, macros, quick picker, ingredient preview, and CTA.
- `RiaBubble` in `src/components/RiaBubble.jsx`: Reusable contextual message component scaffolded in Phase 1 for later phases.
- `BudgetBar` in `src/components/BudgetBar.jsx`: Reusable progress bar scaffolded in Phase 1 for later screens.

**Patterns & Conventions:**

- Mobile-only fixed frame around 430px, centered, with top bar and bottom nav visual shell.
- Fallback-first rendering: no blocking first paint, API regeneration only on explicit user action.
- Lightweight React state with `useState`; avoid Redux/Zustand/useReducer.
- Data-driven UI: ingredient names, prices, and Ria text must come from `mealData` object, never hardcoded in JSX.

**Dependencies:**

- React 18+ with Vite.
- Tailwind CSS for utility-first styling.
- Framer Motion for animation primitives (minimal usage in Phase 1, foundation only).
- Lucide React for iconography in top and bottom bars.
- OpenRouter Chat Completions endpoint with key from `VITE_OPENROUTER_KEY`.

## Implementation Phases

### Phase 1: Human Setup and Environment Bootstrap

**Objective:** Complete all manual initialization tasks outside AI coding scope so AI can implement Phase 1 on a clean scaffold.

**Files to Modify/Create:**

- `package.json`: Human-generated via project bootstrap command.
- `index.html`: Human-generated via project bootstrap command.
- `vite.config.js`: Human-generated via project bootstrap command.
- `tailwind.config.js`: Human-generated via Tailwind init command.
- `postcss.config.js`: Human-generated via Tailwind setup command.
- `.env`: Human-created with OpenRouter key placeholder.

**Steps:**

1. Human creates the React + Vite JavaScript project in this workspace and confirms it starts.
2. Human installs required dependencies: Tailwind CSS stack, Framer Motion, and Lucide React.
3. Human performs Tailwind wiring in entry CSS and Vite project defaults.
4. Human adds `.env` with `VITE_OPENROUTER_KEY=your-key-here` and keeps it local-only.
5. Human confirms `npm run dev` launches successfully before handing implementation back to AI.

**Acceptance Criteria:**

- [ ] Repository scaffold exists and runs locally.
- [ ] Required dependencies are installed and importable.
- [ ] Tailwind utilities render correctly in the browser.
- [ ] `.env` is present with OpenRouter key variable name matching codex.
- [ ] Code follows project conventions.

**Manual Testing:** Verify dev server boot, HMR, and visible Tailwind utility rendering in default app shell.

---

### Phase 2: AI Creates Phase 1 File Structure and Base Theming

**Objective:** Establish codex-aligned folder/file structure and visual tokens for a mobile framed Screen 1 shell.

**Files to Modify/Create:**

- `src/App.jsx`: Root composition and state stubs for Phase 1.
- `src/main.jsx`: Global CSS import and app mount.
- `src/index.css`: Tailwind directives and minimal base resets.
- `src/styles/theme.js`: Export color and style tokens from codex palette.
- `src/screens/MealPlanScreen.jsx`: Screen 1 UI composition.
- `src/components/RiaBubble.jsx`: Reusable bubble scaffold (not yet shown in flow).
- `src/components/BudgetBar.jsx`: Reusable budget bar scaffold (not yet active in flow).
- `src/components/AppTopBar.jsx`: HealthifyMe brand/date/avatar bar.
- `src/components/BottomNav.jsx`: Mobile bottom nav shell with cart highlighted.

**Steps:**

1. Create the codex directory layout under `src` to avoid later refactors.
2. Implement theme token module and ensure UI consumes shared tokens.
3. Build mobile frame wrapper with centered 430px viewport simulation.
4. Build top and bottom chrome components used by Screen 1.
5. Integrate shell in `App.jsx` and render placeholder meal content pipeline.
6. Lint and format.

**Acceptance Criteria:**

- [ ] Folder and file organization matches codex structure for current-phase artifacts.
- [ ] Mobile frame renders centered with top bar and bottom nav.
- [ ] Cart tab appears highlighted in bottom nav.
- [ ] RiaBubble and BudgetBar components compile and can render in isolation.
- [ ] Code follows project conventions.

**Manual Testing:** Verify shell appearance at normal and projector-friendly zoom levels, confirm no console errors.

---

### Phase 3: AI Implements Data Layer, Constants, and OpenRouter Client

**Objective:** Build fallback-first meal data and OpenRouter generation pipeline with robust parse/validation fallback behavior.

**Files to Modify/Create:**

- `src/data/fallbackMeal.js`: Exact fallback meal object from codex.
- `src/data/constants.js`: User budget and platform metadata constants.
- `src/api/config.js`: Endpoint/model/key access via `import.meta.env`.
- `src/api/generateMeal.js`: Prompt, JSON schema, fetch call, parse, and guard checks.
- `src/utils/mealValidation.js`: Optional schema guard helper for maintainability.

**Steps:**

1. Add static fallback and constants objects exactly matching codex-required fields.
2. Configure OpenRouter endpoint/model and environment key consumption.
3. Implement `generateMealPlan(userPreference)` with system prompt and schema instructions.
4. Parse model output defensively, including removal of accidental markdown fences.
5. Return success/failure envelope so UI can keep current meal on failure.
6. Lint and format.

**Acceptance Criteria:**

- [ ] Fallback object includes meal, ingredients, and all three Ria message fields.
- [ ] API helper returns structured success/failure object without crashing caller.
- [ ] Parsing tolerates fenced JSON responses and rejects malformed structures.
- [ ] Missing API key or failed request path is handled gracefully.
- [ ] Code follows project conventions.

**Manual Testing:** Trigger generate calls with valid and invalid key states and verify fallback continuity behavior.

---

### Phase 4: AI Builds Meal Plan Screen UX and Quick Picker Regeneration

**Objective:** Deliver full Screen 1 behavior: fallback-first card, quick picker API regeneration, ingredient preview, toast failure handling, and sticky CTA.

**Files to Modify/Create:**

- `src/App.jsx`: Own `mealData`, `isGenerating`, `toast` state and handlers.
- `src/screens/MealPlanScreen.jsx`: Render complete card and interactions.
- `src/components/MealTypePicker.jsx`: Horizontal quick-picker pills.
- `src/components/MealCard.jsx`: Meal summary, tags, macros, prep time, loading state.
- `src/components/IngredientPreview.jsx`: Collapsed preview with count and expand interaction.
- `src/components/Toast.jsx`: Lightweight transient failure feedback.
- `src/components/PrimaryCTA.jsx`: Sticky full-width Get Ingredients button.

**Steps:**

1. Initialize app state with `fallbackMealData` for immediate first paint.
2. Implement quick-picker labels exactly as codex values.
3. On pill tap, set `isGenerating` true and call `generateMealPlan(label)`.
4. On success, replace `mealData`; on failure, keep current data and show toast.
5. Scope loading spinner to meal card only; keep rest of UI interactive.
6. Add ingredient preview collapse/expand and sticky CTA placement.
7. Lint and format.

**Acceptance Criteria:**

- [ ] Screen 1 renders instantly using fallback data.
- [ ] Quick-picker regenerates meals and updates meal card content dynamically.
- [ ] Failed generation keeps existing meal and shows brief toast.
- [ ] Spinner is limited to meal card surface only.
- [ ] Get Ingredients CTA is visible, styled, and sticky.
- [ ] Code follows project conventions.

**Manual Testing:** Run through all quick-picker options, including forced API failure, and verify non-blocking UI behavior.

---

### Phase 5: AI Stabilization, QA Pass, and Demo Readiness for Handoff

**Objective:** Finalize Phase 1 polish and ensure the build is stable for presentation and smooth extension into Phase 2.

**Files to Modify/Create:**

- `src/App.jsx`: Final cleanup and state-flow guardrails.
- `src/screens/MealPlanScreen.jsx`: Visual and spacing refinements.
- `src/components/*.jsx`: Minor consistency passes for typography, spacing, and interactions.
- `README.md`: Brief run and env instructions for presenter handoff.

**Steps:**

1. Perform consistency pass against codex palette, typography, and spacing rules.
2. Remove dead imports/state and ensure components remain composable for next phases.
3. Validate fallback-only mode still demonstrates complete Screen 1 without network.
4. Document run steps and Phase 1 known boundaries in README.
5. Lint and format.

**Acceptance Criteria:**

- [ ] No runtime errors, unresolved imports, or broken interactions in Phase 1 scope.
- [ ] Visual implementation matches codex intent for mobile frame and card polish.
- [ ] README includes minimal run and env guidance for demo operator.
- [ ] Build is stable for progression to pantry and multi-screen phases.
- [ ] Code follows project conventions.

**Manual Testing:** Execute a full Phase 1 demo script: initial load, 2 to 3 successful generations, one failed generation, and CTA visibility confirmation.

## Open Questions

1. Should Phase 1 include a third-party toast utility or a custom local toast component?
   - **Option A:** Third-party package (faster polished behavior, adds dependency).
   - **Option B:** Custom lightweight toast component (no extra dependency, fully controlled style).
   - **Recommendation:** Option B for lower risk and minimal dependency footprint in a demo app.

2. Which macro visualization should be used in Phase 1 meal card?
   - **Option A:** Simple horizontal bars (fastest to implement, clear readability).
   - **Option B:** Circular chart (richer look, higher implementation complexity).
   - **Recommendation:** Option A in Phase 1, defer circular visualization to polish phase if time remains.

3. Should `.env.example` be added in Phase 1 for handoff clarity?
   - **Option A:** Add `.env.example` with variable key only (better collaboration).
   - **Option B:** Skip and rely on README instructions (fewer files).
   - **Recommendation:** Option A, as it reduces setup mistakes before live demo.

## Risks & Mitigation

- **Risk:** OpenRouter responses may contain malformed JSON or extra wrapper text.
  - **Mitigation:** Keep strict parser guards, sanitize fenced output, and fall back without state loss.

- **Risk:** API latency could make demo feel blocked.
  - **Mitigation:** Keep fallback visible, limit loading indicator to meal card, and preserve shell interactivity.

- **Risk:** Tailwind configuration mismatch may break intended visual polish.
  - **Mitigation:** Include explicit manual setup checks in Phase 1 and validate utility rendering early.

- **Risk:** Scope creep into Phase 2 features during Phase 1 implementation.
  - **Mitigation:** Keep pantry/price/swap/transition logic out of this plan and enforce Screen 1 boundary.

## Success Criteria

- [ ] Manual bootstrap and dependency installation are completed by human with clear handoff instructions.
- [ ] AI implements all Phase 1 code artifacts and behavior defined in codex scope.
- [ ] App loads instantly with fallback meal and supports dynamic quick-picker regeneration.
- [ ] API failure handling preserves usability and demonstrates graceful degradation.
- [ ] Reusable `RiaBubble` and `BudgetBar` components are created and ready for Phase 2 integration.
- [ ] Phase 1 is presentation-ready and technically aligned for subsequent phases.
