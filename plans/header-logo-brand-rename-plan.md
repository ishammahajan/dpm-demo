## Plan: Header Logo And Brand Rename

Replace the existing leaf icon in the top bar with the provided jpeg logo and rename the brand label from HealthifyMe to Healthify. Keep scope minimal and localized so behavior and navigation remain unchanged.

**Phases 3**
1. **Phase 1: Header Markup Update**
    - **Objective:** Swap icon markup to image markup and update visible brand text.
    - **Files/Functions to Modify/Create:** src/components/AppTopBar.jsx
    - **Tests to Write:** None (no automated test harness configured in this repository)
    - **Steps:**
        1. Replace the leaf icon element with an image element using /healthify-logo.jpeg.
        2. Change the title string from HealthifyMe to Healthify.
        3. Preserve existing header structure and accessibility semantics.

2. **Phase 2: Logo Styling Alignment**
    - **Objective:** Ensure the new logo visually aligns with existing top bar proportions.
    - **Files/Functions to Modify/Create:** src/components/AppTopBar.jsx and related existing style file only if needed
    - **Tests to Write:** None (no automated test harness configured in this repository)
    - **Steps:**
        1. Add minimal class or inline size constraints for consistent rendering.
        2. Keep spacing and alignment coherent with the current brand row.
        3. Avoid unrelated style changes.

3. **Phase 3: Review And Verification**
    - **Objective:** Validate quality and project health after UI changes.
    - **Files/Functions to Modify/Create:** No functional file changes expected unless review feedback requires fix
    - **Tests to Write:** None (no automated test harness configured in this repository)
    - **Steps:**
        1. Run lint and build checks.
        2. Perform code review via review subagent and apply only required fixes.
        3. Finalize with a concise commit record.

**Open Questions 2**
1. Should the jpeg be strictly square-cropped in display or preserve natural aspect ratio?
2. Should spacing remain unchanged from current brand row layout?
