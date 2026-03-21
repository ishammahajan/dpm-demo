## Phase 2 Complete: Wallet Badge in AppTopBar

Added a wallet balance badge to the global top bar so users can see live wallet funds during the shopping flow. The badge uses rupee formatting and sits with existing top bar chips while preserving current Home/Onboarding visibility rules.

**Files created/changed:**
- plans/wallet-phase-2-complete.md
- src/components/AppTopBar.jsx
- src/index.css

**Functions created/changed:**
- AppTopBar

**Tests created/changed:**
- No automated tests added (project has no test harness configured)

**Review Status:** APPROVED

**Git Commit Message:**
feat: show wallet badge in top bar

- add wallet balance prop and formatted display in AppTopBar
- render wallet icon and rupee amount in top bar meta row
- add wallet chip styling in global stylesheet
