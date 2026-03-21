# Plan: Phase 8 — Swiggy Brand-Level Comparison

**Created:** 2026-03-21
**Status:** Ready for Implementation
**Contract:** None — planned from raw request

## Summary

Replace the multi-platform price comparison model (Blinkit/Zepto/Swiggy) with a single-platform Swiggy Instamart experience where users compare and select between BRANDS of the same ingredient. This touches the data layer (constants, fallback, AI prompt, validation), state management (App.jsx), the PriceCompareScreen rebuild, the SwapCard and PlatformPrice components, and downstream OrderConfirmScreen references. The PlatformPrice component will be replaced by a new BrandOption component, and all platform-selection state becomes brand-selection state.

## Context & Analysis

**Relevant Files:**
- `src/data/constants.js`: Contains `platforms`, `platformDisplayNames` arrays that must be replaced with `deliveryPartner` and `estimatedDelivery` constants
- `src/data/fallbackMeal.js`: All 16 ingredients use `prices: { blinkit, zepto, swiggy }` — must become `brands: [...]` arrays
- `src/api/generateMeal.js`: SYSTEM_PROMPT and JSON_SCHEMA reference multi-platform pricing — must switch to brand arrays
- `src/utils/mealValidation.js`: `hasPlatformPrices()` validates `prices` object with platform keys — must validate `brands` array instead
- `src/App.jsx`: Manages `selectedPlatformsByIngredientId` state, `ingredientPricesById` memo, `getCheapestPlatform()`, `normalizePlatformPrices()`, `createPresentationCartSummary()`, `handlePlatformSelection()`, and `normalizeConfirmedLineItems()` — all need conversion to brand-selection model
- `src/screens/PriceCompareScreen.jsx`: Entire screen renders platform comparison grid — must be rebuilt as brand-selection cards
- `src/screens/OrderConfirmScreen.jsx`: References `platformDisplayNames`, `platforms`, `getRecommendedCheckoutPlatform()`, shows "Platform: X" pills — must show "Swiggy Instamart" and brand name instead
- `src/screens/PantryCheckScreen.jsx`: Uses `platforms` to compute cheapest price for estimate — must use `brands` array min price instead
- `src/components/PlatformPrice.jsx`: Will be replaced entirely by a new BrandOption component
- `src/components/SwapCard.jsx`: References `swap.prices` object — must use `swap.brands` array
- `src/index.css`: Has `.platform-price-grid`, `.platform-price-chip` styles — need replacement with brand-selection styles

**Key Functions/Classes:**
- `getCheapestPlatform()` in `App.jsx` and `PriceCompareScreen.jsx`: Must become `getCheapestBrandIndex()` operating on brands array
- `normalizePlatformPrices()` in `App.jsx`: Must become `normalizeBrands()` validating array of brand objects
- `isValidPlatformSelection()` in `App.jsx`: Must become `isValidBrandSelection()` checking index into brands array
- `hasPlatformPrices()` in `mealValidation.js`: Must become `hasValidBrands()` checking array structure
- `createIngredientPricesById()` in `App.jsx`: Must become `createIngredientBrandsById()` returning brands arrays
- `handlePlatformSelection()` in `App.jsx`: Must become `handleBrandSelection()` storing brand index per ingredient
- `createPresentationCartSummary()` in `App.jsx`: Must use brand-index selection model
- `getRecommendedCheckoutPlatform()` in `OrderConfirmScreen.jsx`: Replace with static "Swiggy Instamart" since single platform

**Patterns & Conventions:**
- State uses string ingredient-ID keys mapping to selection values — preserve this pattern but values become brand indices (numbers) instead of platform strings
- All price math uses `Number.isFinite()` guards and `toLocaleString("en-IN")` for display
- Defensive null/undefined checks everywhere — maintain this pattern for brands arrays
- Components receive currency prop and format consistently

**Dependencies:**
- No new dependencies needed
- motion/react, lucide-react remain unchanged

## Implementation Phases

### Phase 1: Data Layer — Constants and Fallback Meal

**Objective:** Replace platform-centric constants and fallback data with brand-centric structure, establishing the new data shape that all other phases depend on.

**Files to Modify:**
- `src/data/constants.js`: Remove `platforms` and `platformDisplayNames` exports. Add `deliveryPartner` object with name/logo fields, `estimatedDelivery` string constant, and keep budget-related exports unchanged.
- `src/data/fallbackMeal.js`: Convert all 16 ingredients from `prices: { blinkit, zepto, swiggy }` to `brands: [{ name, qty, price }]` arrays. Vegetables/fresh produce should have single-brand entries (no brand differentiation). Dairy, grains, legumes should have 2-3 brand options with realistic Indian brand names (Amul, Mother Dairy, Tata Sampann, Fortune, etc.). The swap object on Quinoa (id:2) must also use `brands` array instead of `prices` object. Update `riaMessages.swapSuggestion` to remove platform references.

**Steps:**
1. In `constants.js`, remove `platforms` array and `platformDisplayNames` object
2. Add `deliveryPartner` export as `{ name: "Swiggy Instamart", shortName: "Swiggy" }` and `estimatedDelivery` as `"8-12 mins"`
3. In `fallbackMeal.js`, convert each ingredient's `prices` to `brands` array — use realistic Indian brand names and prices. For vegetables (Bell Pepper, Spinach, Onion, Tomato, Cucumber, Fresh Coriander) use a single entry like `[{ name: "Fresh", qty: "2 medium", price: 74 }]`. For dairy (Paneer, Yogurt) use 3 brands. For grains (Quinoa, Whole Wheat Wraps) use 2-3 brands. For legumes (Chickpeas) use 2-3 brands. For spices and oils use 1-2 brands.
4. Convert the swap object on ingredient id:2 from `prices: { blinkit, zepto, swiggy }` to `brands: [...]` format
5. Update swap `savings` to be calculated as cheapest brand price of original minus cheapest brand price of swap
6. Lint and format

**Acceptance Criteria:**
- [ ] No remaining `platforms` or `platformDisplayNames` exports in constants.js
- [ ] `deliveryPartner` and `estimatedDelivery` exports exist
- [ ] All fallback ingredients use `brands` array, no `prices` object
- [ ] Swap object uses `brands` array
- [ ] Fresh produce has single-brand entries
- [ ] `pnpm lint` passes

**Manual Testing:** N/A (downstream consumers will break until later phases — this is expected)

---

### Phase 2: Validation Layer Update

**Objective:** Update `mealValidation.js` to validate the new `brands` array structure instead of platform prices.

**Files to Modify:**
- `src/utils/mealValidation.js`: Replace `hasPlatformPrices()` with `hasValidBrands()`. Remove import of `platforms` from constants. Update `isValidSwap()` to check `swap.brands` instead of `swap.prices`. Update the ingredient validation in `hasMinimumMealStructure()`.

**Steps:**
1. Remove the `import { platforms } from "../data/constants"` line
2. Replace `hasPlatformPrices(prices)` function with `hasValidBrands(brands)` that checks: is an array, has at least 1 entry, every entry is an object with string `name`, string `qty`, and finite non-negative number `price`
3. Update `isValidSwap()` to check `swap.brands` with `hasValidBrands` instead of `swap.prices` with `hasPlatformPrices`
4. Update the ingredient validation in `hasMinimumMealStructure()` to call `hasValidBrands(ingredient.brands)` instead of `hasPlatformPrices(ingredient.prices)`
5. Lint and format

**Acceptance Criteria:**
- [ ] No import of `platforms` from constants
- [ ] `hasValidBrands()` validates array of `{ name, qty, price }` objects
- [ ] Swap validation uses `swap.brands`
- [ ] Ingredient validation uses `ingredient.brands`
- [ ] `pnpm lint` passes

**Manual Testing:** N/A (unit-level change, downstream consumers updated in later phases)

---

### Phase 3: AI Prompt and Schema Update

**Objective:** Update the AI generation prompt and JSON schema to request brand arrays instead of platform prices.

**Files to Modify:**
- `src/api/generateMeal.js`: Update SYSTEM_PROMPT rules to describe brand-level pricing within Swiggy Instamart. Update JSON_SCHEMA to show `brands` array structure. Update `buildUserMessage()` to remove platform references.

**Steps:**
1. In SYSTEM_PROMPT, replace rules about platform pricing with brand-level pricing rules: "Each ingredient must have a brands array with 1-3 brand options available on Swiggy Instamart. Fresh produce (vegetables, fruits, herbs) should have 1 entry. Packaged goods (dairy, grains, legumes, oils, spices) should have 2-3 brand options with realistic Indian brand names and slightly different prices."
2. Remove rules mentioning Blinkit, Zepto, Swiggy as platforms
3. Update the swap description to use `brands` array instead of `prices` object
4. Update swap savings rule: "savings = cheapest brand price of original minus cheapest brand price of swap"
5. In JSON_SCHEMA, replace `"prices": { "blinkit": number, "zepto": number, "swiggy": number }` with `"brands": [{ "name": "string — brand name", "qty": "string — pack size", "price": number }]` in both ingredient and swap schemas
6. In `buildUserMessage()`, replace the line about "Blinkit, Zepto, Swiggy" platforms with "Use realistic brand names available on Swiggy Instamart for Indian grocery items in 2025"
7. Lint and format

**Acceptance Criteria:**
- [ ] No references to Blinkit, Zepto, or multi-platform comparison in prompt or schema
- [ ] JSON_SCHEMA shows `brands` array structure for ingredients and swaps
- [ ] User message references Swiggy Instamart brand pricing
- [ ] `pnpm lint` passes

**Manual Testing:** N/A (AI generation can be tested after full integration)

---

### Phase 4: App.jsx State and Helper Refactor

**Objective:** Convert all platform-selection state, helpers, and derived values in App.jsx to brand-selection model. This is the largest single phase and the critical integration point.

**Files to Modify:**
- `src/App.jsx`: Refactor state from platform-keyed to brand-index-keyed. Replace all platform helper functions with brand equivalents. Update all derived computations, handlers, and presentation mode logic.

**Steps:**
1. Remove `platforms` import from constants. Add `deliveryPartner` import if needed.
2. Replace `createIngredientPricesById()` with `createIngredientBrandsById()` — returns `{ [ingredientId]: brands[] }` where brands is the array from the ingredient
3. Replace `getCheapestPlatform(prices)` with `getCheapestBrandIndex(brands)` — returns the index of the brand with the lowest price in the array, defaulting to 0
4. Replace `isValidPlatformSelection(platform, prices)` with `isValidBrandSelection(brandIndex, brands)` — checks that brandIndex is a valid integer index into the brands array with a finite non-negative price
5. Replace `normalizePlatformPrices(prices)` with `normalizeBrands(brands)` — validates and returns a clean brands array, filtering out invalid entries
6. Rename state: `selectedPlatformsByIngredientId` becomes `selectedBrandByIngredientId` (stores `{ [ingredientId]: brandIndex }`)
7. Rename `setSelectedPlatformsByIngredientId` to `setSelectedBrandByIngredientId`
8. Update the `useEffect` that initializes selections on `buyIngredientIds` change (around line 686-716) to use `getCheapestBrandIndex` instead of `getCheapestPlatform`
9. Replace `handlePlatformSelection()` with `handleBrandSelection(ingredientId, brandIndex)` — validates via `isValidBrandSelection`, stores index
10. Update `handleSwapDecision()` — when accepting swap, find cheapest brand index of `swap.brands` instead of cheapest platform
11. Update `normalizeConfirmedLineItems()` — use brand-index selection model, store `selectedBrandIndex`, `selectedBrandName`, `selectedPrice` per line item instead of `selectedPlatform` and `platformPrices`
12. Update `createPresentationCartSummary()` — use brand-index selection model
13. Update `handleConfirmCart()` — compute stats without platform breakdown (single platform = Swiggy Instamart)
14. Update the `mealData.ingredients` reset effect (line 646-653) to reset `selectedBrandByIngredientId` instead
15. Update all prop names passed to PriceCompareScreen: `selectedPlatformsByIngredientId` becomes `selectedBrandByIngredientId`, `onPlatformSelect` becomes `onBrandSelect`
16. Update prop names passed to OrderConfirmScreen if needed (confirmedCartSummary shape changes)
17. Lint and format

**Acceptance Criteria:**
- [ ] No `platforms` import in App.jsx
- [ ] State uses brand-index model (`selectedBrandByIngredientId`)
- [ ] All helper functions operate on `brands` arrays
- [ ] `handleBrandSelection` validates and stores brand index
- [ ] `handleSwapDecision` finds cheapest brand index
- [ ] Presentation mode cart summary uses brand model
- [ ] `pnpm lint` passes

**Manual Testing:** App will not render correctly yet (screens not updated), but lint should pass.

---

### Phase 5: New BrandOption Component and SwapCard Update

**Objective:** Replace PlatformPrice component with BrandOption component. Update SwapCard to use brands array.

**Files to Modify:**
- `src/components/PlatformPrice.jsx`: Rename file to `BrandOption.jsx` and rewrite as a brand selection radio button showing brand name, pack qty, price, and "Best Price" pill for cheapest
- `src/components/SwapCard.jsx`: Replace `swap.prices` usage with `swap.brands` array, show cheapest brand price instead of cheapest platform price, remove "across platforms" text

**Steps:**
1. Rewrite `PlatformPrice.jsx` as `BrandOption.jsx` exporting `BrandOption` component. Props: `brandName`, `brandQty`, `price`, `currency`, `isSelected`, `isCheapest`, `onSelect`. Render as a button with brand name, qty label, price display, "Best Price" pill when `isCheapest`, "Selected" indicator when `isSelected`. Reuse existing CSS class patterns but rename from `.platform-price-chip` to `.brand-option-chip` (or keep existing classes and remap — implementer's choice for minimal CSS changes).
2. Update `SwapCard.jsx`: Change `getCheapestPrice(swap.prices)` to find the minimum price from `swap.brands` array. Update the price display text from "across platforms" to show the cheapest brand name and price. Keep the accept/reject button pattern unchanged.
3. Lint and format

**Acceptance Criteria:**
- [ ] `BrandOption` component exists and renders brand name, qty, price, Best Price pill, Selected state
- [ ] `SwapCard` uses `swap.brands` array for cheapest price computation
- [ ] No references to `platformDisplayNames` or `platforms` in either component
- [ ] `pnpm lint` passes

**Manual Testing:** Components not yet wired to screen — tested in Phase 6.

---

### Phase 6: PriceCompareScreen Rebuild

**Objective:** Rebuild the PriceCompareScreen to show Swiggy Instamart header with brand-level selection per ingredient.

**Files to Modify:**
- `src/screens/PriceCompareScreen.jsx`: Complete rewrite of rendering logic while preserving the cart total computation pattern. Replace platform grid with brand radio selection per ingredient.

**Steps:**
1. Remove imports of `PlatformPrice` and `platforms` from constants
2. Import `BrandOption` from components and `deliveryPartner`, `estimatedDelivery` from constants
3. Replace `getCheapestPlatform(prices)` with `getCheapestBrandIndex(brands)` helper (find index of min price in brands array)
4. Replace `isValidPlatformPrice` with `isValidBrandSelection` (check index validity)
5. Replace `hasValidSwapData` to check `swap.brands` instead of `swap.prices`
6. Update `getResolvedLineItem` to return `brands` array from either swap or ingredient
7. Update props: receive `selectedBrandByIngredientId` instead of `selectedPlatformsByIngredientId`, `onBrandSelect` instead of `onPlatformSelect`
8. Update `resolvedCartLineItems` computation: resolve `selectedBrandIndex` instead of `selectedPlatform`, get `selectedPrice` from `brands[selectedBrandIndex].price`
9. Replace the section title and header: show "Swiggy Instamart" with delivery estimate badge instead of "Price Compare"
10. Replace the summary text: show item count and cart total without "selected platforms" count
11. Keep swap suggestion section (RiaBubble + SwapCard) — it already works with updated SwapCard from Phase 5
12. Replace the ingredient card rendering: for each ingredient, show expandable card with ingredient name/qty, selected brand and price, and a brand selection group using BrandOption components. If brands array has only 1 entry (fresh produce), show it without radio selection affordance.
13. Keep cart total footer and Confirm Cart button — update `onConfirmCart` payload to include `selectedBrandByIngredientId` and brand-level line items instead of platform data
14. Lint and format

**Acceptance Criteria:**
- [ ] No references to `platforms`, `PlatformPrice`, `platformDisplayNames`
- [ ] Swiggy Instamart header with delivery estimate shown
- [ ] Each ingredient shows brand options with radio-style selection
- [ ] Single-brand items (fresh produce) render without selector
- [ ] Cheapest brand pre-selected with "Best Price" pill
- [ ] Cart total updates correctly when brand selection changes
- [ ] Swap accept/reject updates cart total
- [ ] `pnpm lint` passes

**Manual Testing:** Navigate to Screen 3 — verify brand selection cards render, cheapest is pre-selected, total updates on selection change, swap works, Confirm Cart navigates to Screen 4.

---

### Phase 7: OrderConfirmScreen and PantryCheckScreen Updates

**Objective:** Update downstream screens to work with brand-based data instead of platform-based data.

**Files to Modify:**
- `src/screens/OrderConfirmScreen.jsx`: Remove platform recommendation logic, show "Swiggy Instamart" as the single delivery partner, show selected brand name per line item instead of platform name
- `src/screens/PantryCheckScreen.jsx`: Update `getCheapestPrice()` to find minimum from `brands` array instead of iterating `platforms`

**Steps:**
1. In `OrderConfirmScreen.jsx`: Remove imports of `platforms`, `platformDisplayNames`. Import `deliveryPartner` from constants. Remove `getPlatformStats()`, `getRecommendedCheckoutPlatform()`, `getPlatformLabel()` functions. Replace "Platform: X" pill on each line item with the selected brand name. Replace "Recommended checkout platform: X" with "Delivering via: Swiggy Instamart". Update `Place Order on X` button label to `Place Order on Swiggy Instamart`. The line items from `confirmedCartSummary` will now have `selectedBrandName` instead of `selectedPlatform`.
2. In `PantryCheckScreen.jsx`: Remove `platforms` import. Update `getCheapestPrice()` to accept `brands` array and return the minimum `price` value from the array entries instead of iterating platform keys.
3. Lint and format

**Acceptance Criteria:**
- [ ] No references to `platforms`, `platformDisplayNames`, Blinkit, or Zepto in either file
- [ ] OrderConfirmScreen shows "Swiggy Instamart" as delivery partner
- [ ] Each line item shows selected brand name
- [ ] PantryCheckScreen estimate uses cheapest brand price
- [ ] `pnpm lint` passes
- [ ] `pnpm build` passes

**Manual Testing:** Full flow walkthrough: Home -> Onboarding -> Meal Plan -> Pantry Check (verify estimate) -> Price Compare (verify brand selection) -> Order Confirm (verify brand names, Swiggy Instamart label, place order). Verify fallback mode works without API key.

---

### Phase 8: CSS Updates and Cleanup

**Objective:** Update CSS class names for brand-selection UI and remove obsolete platform-related styles. Delete the old PlatformPrice.jsx file if not already replaced in-place.

**Files to Modify:**
- `src/index.css`: Rename/update `.platform-price-grid` and `.platform-price-chip` related styles to match the new BrandOption component class names. Add any new styles needed for delivery partner header badge, "Best Price" pill, and single-brand display.
- `src/components/PlatformPrice.jsx`: Delete this file if it was not overwritten in Phase 5 (if BrandOption was created as a new file)

**Steps:**
1. If `PlatformPrice.jsx` still exists as a separate file from `BrandOption.jsx`, delete it
2. In `index.css`, update `.platform-price-grid` to `.brand-option-grid` (or whatever class the BrandOption component uses)
3. Update `.platform-price-chip` and related modifier classes to brand-option equivalents
4. Add `.delivery-partner-badge` style for the Swiggy Instamart header
5. Add `.brand-best-price-pill` style for the "Best Price" indicator
6. Ensure single-brand items render cleanly without excess selection chrome
7. Verify no orphaned `.platform-*` CSS classes remain that are no longer referenced
8. Lint and format

**Acceptance Criteria:**
- [ ] No orphaned PlatformPrice.jsx file
- [ ] CSS class names match component usage
- [ ] Brand selection cards visually styled
- [ ] `pnpm build` passes (no missing references)
- [ ] `pnpm lint` passes

**Manual Testing:** Visual check of brand selection cards, Best Price pill, Swiggy Instamart header badge, swap card styling, and order confirmation screen.

## Open Questions

1. **Should the BrandOption component reuse existing PlatformPrice CSS classes or use new class names?**
   - **Option A:** Rename classes to `.brand-option-*` for semantic clarity — requires CSS updates but is cleaner long-term
   - **Option B:** Keep `.platform-price-*` classes to minimize CSS changes — faster but semantically misleading
   - **Recommendation:** Option A — the rename is mechanical and the codebase is small enough that semantic accuracy matters for maintainability

2. **Should the old `PlatformPrice.jsx` be overwritten in-place or should `BrandOption.jsx` be a new file?**
   - **Option A:** Rename/overwrite `PlatformPrice.jsx` to `BrandOption.jsx` — cleaner git history showing the transformation
   - **Option B:** Create new `BrandOption.jsx` and delete `PlatformPrice.jsx` — clearer separation of old vs new
   - **Recommendation:** Option A — overwrite in place since it is a 1:1 replacement

3. **How should brand index be stored in state — as a number index or as the brand name string?**
   - **Option A:** Store numeric index — simpler, direct array lookup, but fragile if brand order changes between AI generations
   - **Option B:** Store brand name string — more robust for AI-generated data but requires lookup by name
   - **Recommendation:** Option A (numeric index) — the brands array is fixed per generation cycle and state resets on new generation, so index stability is not a concern

## Risks & Mitigation

- **Risk:** Presentation/demo mode has hardcoded platform-selection automation logic that could break silently
  - **Mitigation:** Phase 4 explicitly addresses `createPresentationCartSummary()`. The implementer must verify the presentation step sequence still works by checking all `presentationActionHandlersRef` usages.

- **Risk:** OrderConfirmScreen confirmedCartSummary shape change could cause runtime errors if old cached state persists
  - **Mitigation:** The existing `useEffect` on `mealData.ingredients` already resets `confirmedCartSummary` to null. Shape migration is not needed.

- **Risk:** AI-generated responses might not follow the new brands schema reliably
  - **Mitigation:** Fallback mode is the primary demo path. Validation in mealValidation.js (Phase 2) will reject malformed AI responses and the app falls back gracefully.

- **Risk:** The PantryCheckScreen estimate calculation references platforms for cheapest-price — if missed, estimate will show 0 or NaN
  - **Mitigation:** Explicitly addressed in Phase 7 with the `getCheapestPrice` refactor.

## Success Criteria

- [ ] Zero remaining references to Blinkit, Zepto, or multi-platform comparison in source code
- [ ] Brand selection on PriceCompareScreen updates cart total correctly in real-time
- [ ] Swap accept/reject works with brand-level pricing
- [ ] Fresh produce shows single option without brand selector affordance
- [ ] App works end-to-end in fallback mode (no API key)
- [ ] Budget bar projections remain mathematically correct
- [ ] Presentation/demo mode still functions if enabled
- [ ] `pnpm lint` and `pnpm build` pass
- [ ] All 8 phases complete and verified