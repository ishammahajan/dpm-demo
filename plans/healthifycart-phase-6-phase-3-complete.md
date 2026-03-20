## Phase 3 Complete: App-Level Multi-Day Generation State and Trigger Flow

Introduced App-level day-count orchestration and unified regeneration handling across quick picks, day-count updates, and custom preferences. Generation now flows through one shared async path with request race protection, fallback-safe behavior, and coalesced day-change triggering. Screen 1 was minimally wired to exercise these handlers ahead of the full UI redesign phase.

**Files created/changed:**
- `src/App.jsx`
- `src/screens/MealPlanScreen.jsx`
- `src/index.css`

**Functions created/changed:**
- `clampPlanningDayCount`
- `getPlanDayCount`
- `clearPendingDayGenerationTimeout`
- `runMealGeneration`
- `handleQuickPick`
- `handlePlanningDayCountChange`
- `handleCustomPreferenceGenerate`

**Tests created/changed:**
- None (no automated test harness configured in repository)

**Review Status:** APPROVED

**Git Commit Message:**
feat: wire multi-day generation flow

- centralize quick-pick, day-count, and custom generation logic
- add coalesced day-change triggering with stale-request protection
- expose dynamic day-based CTA and Screen 1 handler wiring