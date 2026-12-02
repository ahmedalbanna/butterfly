# Maison Papillon

A cinematic luxury boutique built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, and an OpenAI-compatible AI backend.

Maison Papillon presents fine jewelry, sculpted leather goods, and heirloom horology & eyewear through an editorial, gallery-monograph interface: alabaster surfaces, deep espresso typography, burnished gold accents, and grounded AI styling guidance.

## Experience

- **Cinematic Home** — Snap-scroll chapters by category with editorial typewriter reveals and product detail inspection.
- **Collection** — Filterable boutique grid with category pills, price refinement, and sort.
- **Product Detail** — Gallery, catalog reference (MP SKU), materials, care, and grounded specifications.
- **Private Stylist** — Catalog-grounded chat with grounded citations (reference, material, price, action).
- **Style Atelier** — Image or description input returns grounded suggestions from the collection.
- **Voice Consultation** — Product voice inquiry with real TTS when configured, demo fallback otherwise.
- **Selection & Checkout** — Persistent cart, validated checkout with optional delivery-location map picker (Nominatim reverse geocode), local order record.
- **Visit the Maison** — OpenStreetMap boutique map on the home journey, pinning the Sanaa atelier.

## Design System

- **Fonts:** Playfair Display (headline), Raleway (body/UI), Spline Sans Mono (catalog/specs)
- **Palette:** Alabaster `#FBF9F6`, Deep Espresso `#250F03`, Burnished Gold `#C9971E`
- **Principles:** Flat tonal layering, 1px hairlines, sharp editorial frames, pill controls, measured motion

## Tech

- Next.js 15 / React 19 / TypeScript
- Tailwind CSS + shadcn/ui primitives
- OpenAI-compatible AI (NVIDIA Integrate by default) for stylist flows
- Zod + React Hook Form for validation
- Leaflet + React-Leaflet with OpenStreetMap tiles / Nominatim reverse geocode (no API key)
- Vitest + Testing Library for unit tests

## Local Development

```bash
npm install
cp .env.example .env.local   # add NVIDIA_API_KEY (or OPENAI_API_KEY) for live AI
npm run dev                  # http://localhost:9002
```

## Scripts

```bash
npm run dev
npm run typecheck
npm test
npm run build
```

## Notes

- AI features require `NVIDIA_API_KEY` (or `OPENAI_API_KEY`), with optional `OPENAI_BASE_URL`/`OPENAI_MODEL`.
- Maps use public OpenStreetMap tile and Nominatim services; no API key. Nominatim reverse geocode is best-effort and network-dependent.
- Without a key, chat/voice degrade gracefully with user-visible fallback behavior. Voice TTS is optional via `OPENAI_TTS_MODEL`.
- Product images use remote placeholders (`images.unsplash.com`, `picsum.photos`). No binary assets committed.