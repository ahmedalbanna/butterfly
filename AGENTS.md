# 🤖 Information for Future Agents — Maison Papillon

Technical context for AI agents. Rebranded to Maison Papillon design system.

## 🏛️ Architecture Overview

Maison Papillon is a **Cinematic Single-Page Experience** (`src/app/page.tsx`) plus full boutique routes (`/shop`, `/product/[id]`, `/cart`, `/checkout`, `/showcase`). All wrapped in `src/app/layout.tsx` `ErrorBoundary` → `AuthProvider` → `ChatProvider` → `VoiceCallProvider` → `CartProvider` with `VoiceCallOverlay`+`ChatOverlay`+`ConsentBanner`+`OrganizationJsonLd` persisting across routes.

### Key State Managers (Contexts)

1. **`CartProvider`** `src/context/cart-context.tsx` + `src/lib/cart-schema.ts` (`CartItemSchema`, `CartArraySchema`) — selection, `isHydrated` guard, `safeParseCart` via `zod`, `localStorage maison-papillon_cart`, `storage` event sync. Exports `isHydrated`.
2. **`ChatProvider`** `src/context/chat-context.tsx` — Private Stylist conversation; `history.slice(-10)`, rate-limit `8/min` via `sendTimesRef`, persists `maison-papillon_chat`, `isTyping`, `clearChat`; integrates `aiStylistChat` `src/ai/flows/ai-stylist-chat-flow.ts`.
3. **`VoiceCallProvider`** `src/context/voice-call-context.tsx` — global call; attempts real `productVoiceInquiry` TTS then `DEMO_AUDIO` fallback (`isDemo`), `connectTimeoutRef` cleanup, `isMuted/isMinimized/audioUrl`.
4. **`AuthProvider`** `src/context/auth-context.tsx` — mock `User` (`email/displayName`) `localStorage maison-papillon_user`, `signIn(email)`/`signOut()`; TODO swap to `firebase` `11.9.1`.

### Supporting Libs

- `src/lib/products.ts` — **source of truth** 8 products (`sku` MP-*, `stock`, `ProductCategory` Jewelry/Leather/Horology/Eyewear, `getProductById`, `MIN/MAX_PRODUCT_PRICE`, `CATEGORIES as const`).
- `src/lib/orders.ts` — `OrderSchema` (`zod`), `saveOrder`/`getOrders`/`createOrderFromCart` (cap 20, localStorage + Firestore TODO) wired to checkout `src/app/checkout/page.tsx`.
- `src/lib/analytics.ts` — `track(event, props)` (`dataLayer` + console), hooks: `add_to_bag`/`sparkle_interact` on home, `purchase` on checkout.
- `src/lib/cart-schema.ts` — extracted for Vitest (avoids JSX `preserve`).

## 🧠 AI Integration (OpenAI-Compatible)

Location `src/ai/flows/`:

- **Persona:** "The Private Stylist" — informed, poised, concrete private-salon archivist. Names exact materials, proportions, craft. Never generic filler. Concise 2–4 sentences, catalog-grounded, never invent.
- **Grounded citations:** Every recommendation cites exact catalog reference (`MP-JWL-014`), material tag, and price, paired with a direct verb action (`Pair in Look`, `Inspect Piece`).
- **Provider:** OpenAI-compatible chat completions via `src/ai/genkit.ts` (OpenAI SDK). Default base URL `https://integrate.api.nvidia.com/v1`; key `NVIDIA_API_KEY` or `OPENAI_API_KEY`; model `OPENAI_MODEL` (default `meta/llama-3.3-70b-instruct`). `assertAIConfigured()` throws a user-visible error when no key is set.
- **Flows:**
  - `ai-stylist-chat-flow.ts` — injects `CATALOG` (name/SKU/category/price/materials/stock) into system prompt, trims history to last 10.
  - `generate-accessory-suggestions.ts` — `CATALOG_NAMES` constrained, XOR `imageUri` vs `styleDescription`, valid-set filter, JSON-parsed suggestions.
  - `product-voice-inquiry-flow.ts` — optional TTS via `OPENAI_TTS_MODEL`/`OPENAI_TTS_VOICE` on `/v1/audio/speech`; without TTS config, voice context falls back to demo audio.

**Registration:** `src/ai/dev.ts` imports all 3. Missing AI key → chat toast `Stylist unavailable`, voice demo fallback.

## 🎨 UI/UX Guidelines

- **Typography:** `Playfair Display` (display/headline, `--font-playfair`), `Raleway` (body/UI, `--font-raleway`), `Spline Sans Mono` (catalog refs/specs, `--font-spline-mono`) via `next/font/google` in `src/app/layout.tsx`.
- **Colors:** Alabaster background `#FBF9F6`, Deep Espresso primary `#250F03`, Burnished Gold accent `#C9971E`. Tokens in `src/app/globals.css` (light + dark), mapped in `tailwind.config.ts`.
- **Depth:** Flat tonal layering, 1px hairline borders (`border-border` / `outline-variant`). No drop shadows on editorial cards. No heavy glassmorphism.
- **Shapes:** `0–4px` for frames/cards; `rounded-full` for interactive chips/pills.
- **Motion:** `duration-state` 150ms, `duration-reveal` 600ms, `duration-drawer` 350ms; ease tokens `ease-state/reveal/drawer`. Animate only `transform`/`opacity`. `prefers-reduced-motion` respected globally.
- **Voice:** Informed, poised, concrete private-salon archivist. Name exact materials/proportions. No generic filler. Uppercase wide-tracking eyebrows/labels; Title Case display/headlines; sentence case body.
- **A11y:** `aria-label` on icon buttons, `sr-only` labels where needed, `role=navigation` landmarks, `aria-current` for active nav, contrast-safe muted text.

## 🛠️ Important Files

- `src/lib/products.ts` — boutique source of truth (8 products, MP SKUs).
- `src/app/page.tsx` — cinematic home (snap-scroll chapters, typewriter, cart sheet).
- `src/app/shop/page.tsx` — filterable collection grid (category pills, price slider, sort).
- `src/app/showcase/page.tsx` — Style Atelier (image/description → grounded suggestions).
- `src/app/product/[id]/page.tsx` + `layout.tsx` — product detail + SSG + metadata.
- `src/app/checkout/page.tsx` — `react-hook-form`+`zod` checkout, `saveOrder`+`track`.
- `src/components/voice-call-overlay.tsx` — global call UI (minimized bubble + full consultation).
- `src/components/chat-overlay.tsx` — docked private stylist drawer.
- `src/components/error-boundary.tsx` / `consent-banner.tsx` / `json-ld.tsx` — platform.
- `src/context/cart-context.tsx` / `chat-context.tsx` / `voice-call-context.tsx` / `auth-context.tsx` — state.

## ⚠️ Constraints

- **No Binary Files:** Use `PlaceHolderImages` `src/lib/placeholder-images.ts` (`images.unsplash.com`, `picsum.photos` via `next.config.ts`).
- **Client Components:** Interaction-heavy `'use client'` (`page.tsx`, overlays, contexts, `checkout`).
- **Frugality:** Concise luxury aesthetic; avoid gratuitous deps.
- **Testing:** `vitest.config.ts` (`jsdom`, `globals`) + `vitest.setup.ts`; `npm test` covers lib/schema tests.
- **Deploy:** `apphosting.yaml` + `NVIDIA_API_KEY` secret; `.env.example` for local.