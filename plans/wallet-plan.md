# Plan: Phase 9 — In-App Wallet

**Created:** 2026-03-21
**Status:** Ready for Implementation
**Contract:** None — planned from raw request

## Summary

Add a simulated HealthifyMe wallet with a pre-loaded balance of 1,500 rupees. The wallet badge appears in the AppTopBar across all screens, wallet payment replaces the platform-based "Place Order" flow on OrderConfirmScreen, and an insufficient-balance "Add Money" modal handles edge cases. This is a UI-only simulation with no real payment integration.

**Important assumption:** This plan is written against the post-Phase-8 data model where the app uses a single Swiggy Instamart delivery partner with brand-level selection (no multi-platform model). References to `deliveryPartner`, `estimatedDelivery`, brand-based line items, and `selectedBrandName` assume Phase 8 is complete.

## Context & Analysis

**Relevant Files:**
- `src/App.jsx`: Root orchestrator — needs wallet state (`walletBalance`), deduction handler, and prop threading to AppTopBar and OrderConfirmScreen
- `src/components/AppTopBar.jsx`: Top navigation bar — needs wallet badge pill and "Why Wallet?" tooltip
- `src/screens/OrderConfirmScreen.jsx`: Screen 4 — needs wallet payment section, "Pay from Wallet" button, insufficient balance flow, "Add Money" modal, and second Ria bubble after payment
- `src/data/constants.js`: Wallet default balance constant
- `src/index.css`: Styles for wallet badge, tooltip, payment section, Add Money modal, and button states
- `src/components/ConfettiOverlay.jsx`: Already exists and works — no changes needed
- `src/components/RiaBubble.jsx`: Already exists — used as-is for second bubble
- `src/components/PrimaryCTA.jsx`: Already exists — used as-is or with variant styling

**Key Functions/Classes:**
- `handlePlaceOrder()` in `App.jsx`: Currently triggers loading -> confetti -> complete lifecycle. Must be extended to also deduct wallet balance.
- `AppTopBar` in `AppTopBar.jsx`: Currently shows brand block, date chip, avatar. Must gain wallet pill.
- `OrderConfirmScreen` in `OrderConfirmScreen.jsx`: Currently receives `onPlaceOrder` callback. Must receive wallet props and manage local Add Money modal state.

**Patterns & Conventions:**
- State lives in App.jsx with prop drilling to screens — wallet state follows this pattern
- All price display uses `budgetCurrency` + `Number.toLocaleString("en-IN")` — wallet display must follow same pattern
- Components use CSS classes defined in index.css with BEM-like naming (e.g., `.order-confirm-card`, `.order-total-row`)
- Motion animations use `motion/react` with spring-like cubic bezier `[0.22, 1, 0.36, 1]`
- Lucide icons used throughout — `Wallet` and `Info` icons available from lucide-react
- `shouldHideGlobalTopBar` controls AppTopBar visibility on Home/Onboarding — wallet visible whenever AppTopBar is visible

**Dependencies:**
- `lucide-react`: Already installed — provides `Wallet` and `Info` icons
- `motion/react`: Already installed — used for modal animation
- No new dependencies needed

## Implementation Phases

### Phase 1: Wallet Constant and App State

**Objective:** Add the wallet default balance constant and wallet state to App.jsx, threading wallet props to AppTopBar and OrderConfirmScreen.

**Files to Modify:**
- `src/data/constants.js`: Add `defaultWalletBalance` export set to 1500
- `src/App.jsx`: Add `walletBalance` state initialized to `defaultWalletBalance`. Create `handleWalletDeduction(amount)` that subtracts from balance (with guard against negative). Create `handleAddMoney(amount)` that adds to balance. Pass `walletBalance` to `AppTopBar`. Pass `walletBalance`, `onWalletPay`, and `onAddMoney` to `OrderConfirmScreen`. Update `handlePlaceOrder` to call wallet deduction with the cart total before triggering the order lifecycle.

**Steps:**
1. In `constants.js`, add `export const defaultWalletBalance = 1500;` after the budget defaults
2. In `App.jsx`, import `defaultWalletBalance` from constants
3. Add `const [walletBalance, setWalletBalance] = useState(defaultWalletBalance);` alongside existing state declarations
4. Create `handleWalletDeduction` function that accepts an amount, validates it is finite and positive, and calls `setWalletBalance(prev => Math.max(0, prev - amount))`
5. Create `handleAddMoney` function that accepts an amount, validates it, and calls `setWalletBalance(prev => prev + amount)`
6. Modify `handlePlaceOrder` to accept a `cartTotal` parameter (second argument or via options). After the existing placement guards, call `handleWalletDeduction(cartTotal)` before setting the loading state. The `cartTotal` will be passed by OrderConfirmScreen when it calls `onPlaceOrder`.
7. Pass `walletBalance` prop to `AppTopBar`
8. Pass `walletBalance`, `onAddMoney={handleAddMoney}` to `OrderConfirmScreen`
9. Lint and format

**Acceptance Criteria:**
- [ ] `defaultWalletBalance` exported from constants.js
- [ ] `walletBalance` state exists in App.jsx with default 1500
- [ ] `handlePlaceOrder` deducts cart total from wallet
- [ ] `walletBalance` prop passed to AppTopBar
- [ ] `walletBalance` and `onAddMoney` props passed to OrderConfirmScreen
- [ ] `pnpm lint` passes

**Manual Testing:** App loads without errors. Wallet state exists but is not yet visible in UI.

---

### Phase 2: Wallet Badge in AppTopBar

**Objective:** Add the wallet balance pill with Lucide Wallet icon to the top navigation bar, visible on all screens where the top bar appears.

**Files to Modify:**
- `src/components/AppTopBar.jsx`: Add `walletBalance` prop with default 1500. Render a pill-shaped badge between the date chip and avatar chip in the `.top-bar-meta` section showing the Wallet icon and formatted balance.
- `src/index.css`: Add `.wallet-chip` styles matching the `.date-chip` visual language but with a distinct green-tinted background to draw attention.

**Steps:**
1. In `AppTopBar.jsx`, import `Wallet` from `lucide-react`
2. Add `walletBalance = 1500` to the destructured props
3. Format the balance for display using `walletBalance.toLocaleString("en-IN")`
4. Render a `span` with class `wallet-chip` between the date chip and avatar chip, containing the Wallet icon (size 14) and the formatted balance prefixed with the rupee sign
5. In `index.css`, add `.wallet-chip` styles after the `.date-chip` block: inline-flex, centered items, gap 5px, font-size 12px, font-weight 700, rounded-full (border-radius 999px), padding 4px 10px, background `rgba(45, 181, 68, 0.2)`, color `#34d399` (mint green for dark background contrast)
6. Lint and format

**Acceptance Criteria:**
- [ ] Wallet badge visible in top bar on meal-plan, pantry-check, price-compare, and order-confirm screens
- [ ] Badge shows Wallet icon + formatted balance with rupee sign
- [ ] Badge NOT visible on Home/Onboarding screens (inherits existing `shouldHideGlobalTopBar` logic)
- [ ] Visually consistent with date chip style
- [ ] `pnpm lint` passes

**Manual Testing:** Navigate through all screens. Wallet pill should be visible in top bar with "1,500" displayed. Should not appear on Home or Onboarding screens.

---

### Phase 3: "Why Wallet?" Tooltip

**Objective:** Add an info icon next to the wallet badge that shows a popover explaining the wallet concept on click/tap.

**Files to Modify:**
- `src/components/AppTopBar.jsx`: Add a small info button next to or inside the wallet chip that toggles a tooltip popover on click
- `src/index.css`: Add styles for `.wallet-tooltip-trigger`, `.wallet-tooltip-popover` with arrow, appropriate z-index, and dismiss-on-outside-click behavior

**Steps:**
1. In `AppTopBar.jsx`, import `Info` from `lucide-react` and `useState` from `react`
2. Add local `isTooltipOpen` state (boolean, default false)
3. After the wallet chip span, render a button with class `wallet-tooltip-trigger` containing the Info icon (size 12). On click, toggle `isTooltipOpen`.
4. When `isTooltipOpen` is true, render a positioned popover div with class `wallet-tooltip-popover` containing the text: "Pre-loaded wallet = one-tap ordering. No payment screens, no friction."
5. Add a click-outside handler using a `useEffect` with document click listener that closes the tooltip when clicking outside the trigger/popover. Use a ref on the tooltip container to detect outside clicks.
6. In `index.css`, style `.wallet-tooltip-trigger` as a minimal ghost button (no border, no background, cursor pointer, color matching the wallet chip text). Style `.wallet-tooltip-popover` as an absolute-positioned card: background white, border-radius 10px, padding 10px 14px, font-size 12px, color dark text, box-shadow, max-width 220px, positioned below the trigger with a small CSS triangle arrow pointing up. Give it z-index 10.
7. Lint and format

**Acceptance Criteria:**
- [ ] Info icon visible next to wallet badge
- [ ] Clicking info icon shows tooltip popover with wallet explanation text
- [ ] Clicking outside closes tooltip
- [ ] Tooltip visually positioned below the trigger
- [ ] `pnpm lint` passes

**Manual Testing:** Click the info icon next to wallet badge. Verify popover appears with explanation text. Click elsewhere to dismiss.

---

### Phase 4: OrderConfirmScreen Wallet Payment Section

**Objective:** Replace the generic "Place Order" button with a wallet-aware payment flow showing balance, a green "Pay from Wallet" button when sufficient, and an amber "Insufficient Balance" state when not.

**Files to Modify:**
- `src/screens/OrderConfirmScreen.jsx`: Add `walletBalance` and `onAddMoney` props. Add a payment method card above the CTA showing "Pay via HealthifyMe Wallet" with current balance. Change the CTA button label and color based on balance vs cart total comparison. Add local `isAddMoneyModalOpen` state. When balance is insufficient, show amber-styled button that opens the Add Money modal.

**Steps:**
1. Import `Wallet` from `lucide-react`
2. Add `walletBalance = 1500` and `onAddMoney = () => {}` to the destructured component props
3. Compute `hasEnoughBalance = walletBalance >= cartTotal` and `shortfall = Math.max(0, cartTotal - walletBalance)`
4. Add local state `isAddMoneyModalOpen` (boolean, default false)
5. Add a payment method card (`.wallet-payment-card`) above the sticky CTA area, inside `.meal-screen-content`, after the order total card. Show Wallet icon, "Pay via HealthifyMe Wallet" label, and current formatted balance. Use green text/border when sufficient, amber when insufficient.
6. Update the CTA in the sticky footer: When `hasEnoughBalance` is true, label is `Pay ₹[cartTotal] from Wallet` with standard green styling. When false, label is `Insufficient Balance — Add ₹[shortfall]` with amber/warning styling, and onClick opens the Add Money modal instead of placing the order.
7. When order is complete, update the CTA area to show "Paid from Wallet" confirmation
8. Pass `cartTotal` through the `onPlaceOrder` callback so App.jsx can deduct from wallet (the existing `onPlaceOrder` passes `recommendedPlatform` as first arg — post-Phase-8 this will be unnecessary, so pass cartTotal as part of the options object: `onPlaceOrder(undefined, { cartTotal })`)
9. Lint and format

**Acceptance Criteria:**
- [ ] Wallet payment card visible on OrderConfirmScreen showing balance
- [ ] Green "Pay from Wallet" button when balance >= total
- [ ] Amber "Insufficient Balance" button when balance < total
- [ ] Cart total passed to onPlaceOrder for deduction
- [ ] `pnpm lint` passes

**Manual Testing:** Navigate to Order Confirm with default 1,500 balance. If cart total < 1,500, the green pay button should appear. Clicking it should trigger confetti and deduct balance.

---

### Phase 5: Add Money Modal

**Objective:** Build the "Add Money" modal with preset amount chips that appears when wallet balance is insufficient.

**Files to Modify:**
- `src/screens/OrderConfirmScreen.jsx`: Add the Add Money modal component (rendered inline, not a separate file — follows the pattern of keeping screen-specific UI within the screen). Modal shows preset chips (500, 1000, 2000), a selected state, and an "Add Money" confirmation button.
- `src/index.css`: Add styles for `.add-money-overlay`, `.add-money-modal`, `.add-money-chip`, `.add-money-chip.is-selected`, `.add-money-confirm-button`

**Steps:**
1. In `OrderConfirmScreen.jsx`, add local state `addMoneyAmount` (default null) alongside `isAddMoneyModalOpen`
2. Define `ADD_MONEY_PRESETS = [500, 1000, 2000]` as a module-level constant
3. When `isAddMoneyModalOpen` is true, render a modal overlay (`.add-money-overlay`) with a modal card (`.add-money-modal`). Use Motion for entry animation (fade + slide up).
4. Modal content: heading "Add Money to Wallet", current balance display, preset chips rendered as buttons with class `.add-money-chip` (and `.is-selected` modifier). Clicking a chip sets `addMoneyAmount` to that value.
5. Modal footer: "Add ₹[amount]" confirmation button (disabled until a chip is selected). On click: call `onAddMoney(addMoneyAmount)`, reset `addMoneyAmount` to null, close the modal.
6. Modal has a close/dismiss button (X icon or backdrop click) that resets state and closes.
7. In `index.css`, style the overlay as fixed/absolute with semi-transparent dark background and z-index 8 (above content, below confetti at 6 — actually above confetti, so z-index 12). Style the modal card with white background, rounded corners, padding, centered. Style chips as pill buttons with border, and `.is-selected` gets green fill. Style the confirm button matching PrimaryCTA pattern.
8. Lint and format

**Acceptance Criteria:**
- [ ] Add Money modal opens when insufficient-balance button is clicked
- [ ] Three preset chips displayed (500, 1000, 2000)
- [ ] Selecting a chip highlights it
- [ ] Confirm button calls onAddMoney with selected amount and closes modal
- [ ] Modal can be dismissed without adding money
- [ ] After adding money, if new balance >= cart total, pay button turns green
- [ ] `pnpm lint` passes

**Manual Testing:** Set a scenario where wallet balance < cart total (may require temporarily lowering `defaultWalletBalance` in constants). Click insufficient balance button. Modal should appear with preset chips. Select a chip, confirm, verify balance updates in top bar and pay button turns green.

---

### Phase 6: Ria Wallet Confirmation Bubble and Polish

**Objective:** After order completion, add a second hardcoded Ria bubble showing the wallet deduction details. Polish the full wallet flow with correct balance updates.

**Files to Modify:**
- `src/screens/OrderConfirmScreen.jsx`: After the existing AI-generated Ria bubble in the order completion section, render a second RiaBubble with the wallet payment details. Ensure balance display updates after payment.
- `src/index.css`: Add `.order-wallet-ria-bubble` spacing style if needed (may reuse `.order-confirm-ria-bubble` pattern)

**Steps:**
1. In the `isOrderComplete` / `shouldShowOrderConfirmation` section of `OrderConfirmScreen`, after the existing `RiaBubble` for `orderConfirmationMessage`, add a second `RiaBubble` with a staggered animation delay
2. The second bubble's message should be: "Paid ₹[cartTotal] from your wallet. Remaining balance: ₹[walletBalance - cartTotal]." — compute `newBalance = Math.max(0, walletBalance - cartTotal)` for display (note: the actual deduction happens in App.jsx, but for display purposes compute it locally to avoid a render-timing issue where walletBalance might already be deducted)
3. Use `timestamp="Just now"` on the second bubble
4. The second bubble should use a title like "Wallet" or keep "Ria" — the requirement says it is from Ria, so keep "Ria" as title
5. Ensure the wallet payment card also reflects "Paid" state after order completion (e.g., show a checkmark and "Payment Complete" instead of balance)
6. Verify streak counter card and "Back to Plan" button remain unchanged
7. Lint and format

**Acceptance Criteria:**
- [ ] Two Ria bubbles appear after order completion — first is AI-generated message, second is wallet payment details
- [ ] Second bubble shows correct deducted amount and remaining balance
- [ ] Second bubble has staggered animation delay
- [ ] Streak counter and Back to Plan button still visible
- [ ] Wallet badge in top bar shows updated (reduced) balance after payment
- [ ] `pnpm lint` passes
- [ ] `pnpm build` passes

**Manual Testing:** Complete the full order flow. After confetti clears, verify two Ria bubbles appear. First bubble has the AI/fallback order confirmation message. Second bubble shows "Paid ₹X from your wallet. Remaining balance: ₹Y." Verify top bar wallet badge shows the reduced balance. Verify streak card and Back to Plan button are still present.

## Open Questions

1. **Should the wallet badge appear on Home/Onboarding screens too?**
   - **Option A:** Show wallet badge on ALL screens including Home and Onboarding — requires modifying `shouldHideGlobalTopBar` logic or adding wallet display to those screens independently
   - **Option B:** Show wallet badge only when AppTopBar is visible (post-onboarding screens) — simpler, leverages existing visibility logic
   - **Recommendation:** Option B — the requirement says "visible across all screens" but the Home and Onboarding screens have their own layouts without AppTopBar. Showing the wallet there would require significant layout changes for minimal demo value. The wallet is most relevant in the shopping/ordering flow.

2. **Should the second Ria bubble show the pre-deduction or post-deduction wallet balance?**
   - **Option A:** Show post-deduction balance (actual remaining) — requires either computing locally or waiting for state update
   - **Option B:** Show pre-deduction balance as context — less useful informationally
   - **Recommendation:** Option A — compute `walletBalance - cartTotal` locally in the component for display, since the actual state deduction happens simultaneously in App.jsx via the `onPlaceOrder` callback.

3. **Should wallet balance persist across "Back to Plan" resets?**
   - **Option A:** Reset wallet to default on Back to Plan — simpler, each demo run starts fresh
   - **Option B:** Keep deducted balance — more realistic simulation
   - **Recommendation:** Option B — the wallet balance should persist across the session. Only a full page refresh resets it (since it is just useState). This matches the "real wallet" simulation feel.

## Risks & Mitigation

- **Risk:** Phase 8 (brand comparison) is not yet implemented. If Phase 8 changes the `handlePlaceOrder` signature or `confirmedCartSummary` shape differently than planned, the wallet integration in Phase 9 Phases 1 and 4 may need adjustment.
  - **Mitigation:** The wallet integration points (adding a cartTotal parameter to onPlaceOrder, reading cartTotal from confirmedCartSummary) are minimal and unlikely to conflict. The plan references the Phase 8 plan's documented shape changes.

- **Risk:** The wallet deduction and the order lifecycle state update happen in the same handler, creating a potential timing issue where the second Ria bubble displays incorrect balance.
  - **Mitigation:** Phase 6 explicitly computes `walletBalance - cartTotal` locally in OrderConfirmScreen rather than relying on the already-deducted prop value.

- **Risk:** The Add Money modal z-index could conflict with confetti overlay (z-index 6) or other overlays.
  - **Mitigation:** Phase 5 specifies z-index 12 for the modal overlay, above confetti. The modal should only be visible pre-order anyway (confetti appears post-order).

- **Risk:** Presentation/demo mode auto-plays through to order placement. It currently does not pass a cartTotal, so wallet deduction would fail silently.
  - **Mitigation:** Phase 1 should ensure `handlePlaceOrder` extracts cartTotal from `confirmedCartSummary` if not passed explicitly, providing a fallback path for presentation mode.

## Success Criteria

- [ ] Wallet pill visible in AppTopBar on all post-onboarding screens showing formatted balance
- [ ] "Why Wallet?" tooltip appears on info icon click and dismisses on outside click
- [ ] Pay from wallet works with confetti when balance is sufficient
- [ ] Insufficient balance flow opens Add Money modal with preset chips
- [ ] After adding money, pay button turns green and payment proceeds
- [ ] Two Ria bubbles appear on order completion (AI message + wallet payment details)
- [ ] Balance updates in top bar after payment and persists across screen transitions
- [ ] Streak counter and Back to Plan button remain functional
- [ ] Presentation/demo mode still works (wallet deduction happens automatically)
- [ ] `pnpm lint` and `pnpm build` pass
- [ ] All 6 phases complete and verified