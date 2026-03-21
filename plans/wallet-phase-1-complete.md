## Phase 1 Complete: Wallet Constant and App State

Added wallet configuration and app-level wallet state plumbing, including a safe deduction flow tied to order placement. The app now tracks wallet balance from a default constant and threads the balance and add-money handler into top bar and order confirmation surfaces for upcoming UI phases.

**Files created/changed:**
- plans/wallet-phase-1-complete.md
- src/data/constants.js
- src/App.jsx
- src/screens/OrderConfirmScreen.jsx

**Functions created/changed:**
- resolveWalletDeductionAmount
- handleWalletDeduction
- handleAddMoney
- handlePlaceOrder

**Tests created/changed:**
- No automated tests added (project has no test harness configured)

**Review Status:** APPROVED

**Git Commit Message:**
feat: add wallet state and deduction flow

- add default wallet balance constant and app wallet state
- deduct wallet balance during place-order lifecycle
- thread wallet props to top bar and order confirm
