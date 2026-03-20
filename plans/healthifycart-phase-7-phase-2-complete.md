## Phase 2 Complete: HealthifyMe-Style Home Screen

Built a new Home experience that launches first, visually mirrors the requested HealthifyMe layout, and routes users into onboarding through the primary CTA and Plans nav action. Added a dedicated Home bottom-nav variant while preserving the existing post-onboarding navigation behavior.

**Files created/changed:**
- src/screens/HomeScreen.jsx
- src/components/BottomNav.jsx
- src/styles/theme.js
- src/App.jsx
- src/index.css

**Functions created/changed:**
- HomeScreen
- BottomNav
- App

**Tests created/changed:**
- No automated tests added (project has no test harness configured)

**Review Status:** APPROVED

**Git Commit Message:**
feat: add healthify-style home entry screen

- Add HomeScreen with static trackers and branded promo layout
- Add home bottom nav variant with Plans as the only action
- Wire home CTA and Plans tap to onboarding and hide global top bar pre-onboarding