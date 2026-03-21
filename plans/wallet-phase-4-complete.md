## Phase 4 Complete: OrderConfirm Wallet Payment Section

Integrated wallet-aware payment UI and CTA behavior into the order confirmation screen. The flow now switches between pay and insufficient states based on live wallet balance and forwards cart total into place-order for wallet deduction.

**Files created/changed:**
- plans/wallet-phase-4-complete.md
- src/screens/OrderConfirmScreen.jsx
- src/index.css

**Functions created/changed:**
- OrderConfirmScreen

**Tests created/changed:**
- No automated tests added (project has no test harness configured)

**Review Status:** APPROVED

**Git Commit Message:**
feat: add wallet-aware order confirm cta

- add wallet payment card and balance status messaging
- branch cta behavior for sufficient and insufficient funds
- add warning cta and payment card styling in css
