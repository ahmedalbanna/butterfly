# Blueprint — Maison Papillon

## Vision

**Maison Papillon** — a quiet Parisian digital maison for fine jewelry, sculpted leather goods, and heirloom horology & eyewear. The interface acts as a gallery monograph: vast alabaster negative space, high-contrast Didone serif typography, crisp 1px hairlines, and grounded AI styling guidance.

## Core Experience

| Capability | Purpose | Implementation | Status |
|---|---|---|---|
| **Cinematic Home** | Editorial chaptered browsing | `src/app/page.tsx` snap-scroll sections by category, typewriter reveals, cart sheet | ✅ |
| **Collection** | Refine and browse catalog | `src/app/shop/page.tsx` category pills, price slider, sort, editorial grid | ✅ |
| **Product Detail** | Inspect a piece | `src/app/product/[id]/page.tsx` gallery, SKU/materials/care accordion, SSG | ✅ |
| **Private Stylist Chat** | Catalog-grounded guidance | `src/ai/flows/ai-stylist-chat-flow.ts` CATALOG injected, grounded citations; `ChatProvider` rate-limit 8/min, persisted | ✅ |
| **Style Atelier** | Look/occasion curation | `src/app/showcase/page.tsx` + `generate-accessory-suggestions.ts`, catalog-constrained | ✅ |
| **Voice Consultation** | Spoken product inquiry | `product-voice-inquiry-flow.ts` optional OpenAI-compatible TTS + demo fallback; `VoiceCallOverlay` | ✅ |
| **Selection & Checkout** | Purchase path | `CartProvider` persisted, validated checkout, optional delivery map picker with Nominatim reverse geocode, local `Order` record | ✅ |
| **Visit the Maison** | Boutique location | Home section `src/app/page.tsx` + `src/components/map` Leaflet/OSM, Sanaa pin from `src/lib/boutique.ts` | ✅ |

## Design System

- **Palette:** Alabaster `#FBF9F6`, Deep Espresso `#250F03`, Burnished Gold `#C9971E`
- **Typography:** Playfair Display / Raleway / Spline Sans Mono
- **Depth:** Flat tonal layering, 1px hairlines, no editorial drop shadows
- **Shape:** 0–4px frames, full pill controls
- **Motion:** 150ms state, 600ms reveal, 350ms drawer; transform/opacity only; reduced-motion respected

## AI Grounding

- Catalog is injected into stylist prompts; no invented products/prices.
- Recommendations cite exact SKU, material, price, and a direct action (`Pair in Look`, `Inspect Piece`).
- Missing AI key (`NVIDIA_API_KEY`/`OPENAI_API_KEY`) degrades to user-visible unavailable/demo states.


## Maps

- Leaflet + React-Leaflet render OpenStreetMap tiles (`src/components/map`), loaded client-only (`dynamic`, `ssr: false`).
- Boutique pin: `src/lib/boutique.ts` (Sanaa atelier, best-effort coordinates). Checkout delivery picker: click-to-pin + Nominatim reverse geocode (`src/lib/geocode.ts`); no API key, best-effort external service; manual address entry always valid.

## Compliance & Ops

- `ConsentBanner` stores `maison-papillon_consent`.
- `apphosting.yaml` defines runtime/scaling; secret `NVIDIA_API_KEY`.
- No binary assets; remote placeholder images only.