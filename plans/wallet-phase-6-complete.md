## Phase 6 Complete: Ria Wallet Confirmation Bubble and Polish

Finalized wallet checkout completion UX by adding a second Ria confirmation bubble with wallet deduction details and tightening paid-state messaging. The order confirmation screen now communicates both delivery confirmation and wallet transaction outcome while preserving streak and navigation behavior.

**Files created/changed:**
- plans/wallet-phase-6-complete.md
- src/screens/OrderConfirmScreen.jsx
- src/index.css

**Functions created/changed:**
- OrderConfirmScreen

**Tests created/changed:**
- No automated tests added (project has no test harness configured)

**Review Status:** APPROVED

**Git Commit Message:**
feat: add wallet completion confirmation bubble

- add second Ria bubble with wallet deduction details
- polish paid-state wallet card messaging on completion
- add supporting completion-state styles for wallet ui
