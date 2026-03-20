## Phase 1 Complete: Home-First State and Routing Foundation

Introduced the onboarding gate and user preference model in App-level state, and added foundational routes for Home and Onboarding while preserving the existing Screen 1-4 flow. The app now starts at Home for new sessions and transitions to Meal Plan when onboarding is marked complete.

**Files created/changed:**
- plans/healthifycart-phase-7-plan.md
- src/App.jsx

**Functions created/changed:**
- App
- toOnboarding
- toOnboardingFromHome
- handleOnboardingComplete

**Tests created/changed:**
- No automated tests added (project has no test harness configured)

**Review Status:** APPROVED

**Git Commit Message:**
feat: add home-first onboarding state

- Add hasOnboarded and userPreferences app state defaults
- Add home and onboarding route foundations in App
- Preserve existing meal to order flow and back-to-plan behavior