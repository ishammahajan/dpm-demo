## Phase 3 Complete: Why Wallet Tooltip

Added an inline wallet info trigger with a dismissible tooltip to explain the frictionless wallet concept. The tooltip opens on click, renders the required message, and closes on outside interactions while preserving existing top bar behavior.

**Files created/changed:**
- plans/wallet-phase-3-complete.md
- src/components/AppTopBar.jsx
- src/index.css

**Functions created/changed:**
- AppTopBar

**Tests created/changed:**
- No automated tests added (project has no test harness configured)

**Review Status:** APPROVED

**Git Commit Message:**
feat: add wallet tooltip in top bar

- add info trigger and local tooltip state in AppTopBar
- implement outside-click dismissal with ref and effect
- style tooltip trigger, popover, and arrow in index css
