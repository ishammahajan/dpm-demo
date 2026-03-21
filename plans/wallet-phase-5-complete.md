## Phase 5 Complete: Add Money Modal

Implemented the insufficient-balance recovery modal with preset top-up chips and a guarded confirm action. Users can now add wallet funds in-flow and return to the wallet pay CTA once the balance is sufficient.

**Files created/changed:**
- plans/wallet-phase-5-complete.md
- src/screens/OrderConfirmScreen.jsx
- src/index.css

**Functions created/changed:**
- OrderConfirmScreen

**Tests created/changed:**
- No automated tests added (project has no test harness configured)

**Review Status:** APPROVED

**Git Commit Message:**
feat: add insufficient-balance top-up modal

- add animated add-money modal with preset amount chips
- wire confirm and dismiss flows with state reset behavior
- style overlay, modal, chips, and confirmation button
