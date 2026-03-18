# HealthifyCart Phase 1 Demo

This workspace contains Phase 1 only (Screen 1 meal-plan flow) for demo handoff.

## Run

1. Install dependencies:
   - `pnpm install`
2. Start local demo:
   - `pnpm dev`
3. Production checks:
   - `pnpm lint`
   - `pnpm build`

## Environment

Create a local `.env` file:

```env
VITE_OPENROUTER_KEY=your-openrouter-key
```

Notes:

- If `VITE_OPENROUTER_KEY` is missing, the app runs in fallback demo mode.
- Fallback demo mode still renders full Screen 1 from static meal data and does not require network access.
- Quick picker taps in fallback mode keep the current meal and show a guidance toast.

## Demo Scope (Phase 1)

- Included:
  - Mobile-framed Screen 1 layout
  - Meal card and ingredient preview
  - Quick picker meal regeneration via OpenRouter when key is configured
  - Graceful failure handling with fallback continuity
- Excluded (later phases):
  - Pantry management and swaps flow
  - Multi-screen navigation behavior
  - Checkout/order execution
