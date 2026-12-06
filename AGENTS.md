# AGENTS.md — The Meridian Atlas Engineering & Editorial Invariants

## 1. Editorial Tone & Decision Philosophy
- **Register:** Crisp, neutral, factual reference intelligence (architectural digest crossed with an aviation briefing).
- **Zero Promotional Copy:** Ban subjective hype (`breathtaking`, `nestled`, `vibrant`, `hidden gem`, `unforgettable`, `something for everyone`, `must-see`, `paradise`, `magical`). State concrete metrics, tradeoffs, pricing bands, age suitability, language access, and seasonal realities.
- **Non-Restrictive Exploration:** Never hide, filter out, or block any country, month, or scenario stop based on budget, climate, or visa limits. Surface telemetry clearly (amber/red warnings, blended averages, nearby non-Schengen options) and let the user decide.

## 2. Visual System (Dark-Mode Luxury Cartography)
- **Base Obsidian:** `#0A0E14`
- **Elevated Slate Surfaces:** `#121822` (hover `#18202E`)
- **Hairline Borders:** `1px solid rgba(255, 255, 255, 0.08)` (active `#C9A96E` at 40% opacity)
- **Warm Champagne Accent:** `#C9A96E`
- **Savings Surplus / Compliant Telemetry:** `#34D399` (Emerald)
- **High-Spend / Threshold Caution:** `#F59E0B` (Amber) | **Limit Exceeded:** `#F87171` (Coral Red)
- **Typography:**
  - Editorial Serif (`Instrument Serif` / `Playfair Display`): Country/city titles & dossier headings.
  - UI Sans (`Plus Jakarta Sans`): Dense reference copy, tables, cards.
  - Monospace (`JetBrains Mono`): All currency figures, coordinates, climate metrics, dates, and rolling 180-day Schengen day counters.

## 3. Data Integrity & Real Photography Invariant
- **Annual-Sync Modular Storage:** Every country lives in `src/data/countries/[slug].ts`, validated at test/build time against Zod schemas (`src/schemas/atlas.ts`), carrying a `lastVerified: "YYYY-MM-DD"` stamp.
- **ZERO Guessed or Hallucinated Media URLs:** Every photograph URL MUST originate from `scripts/fetch-verified-media.mjs` (querying public Wikimedia Commons / Wikipedia REST APIs with HTTP 200 verification and license/author attribution stored alongside the URL).
- Every apartment/stay, restaurant, spa, excursion, and micro-location card renders a verified image (or verified gallery) with attribution support and clean fallback styling if offline.

## 4. Tablet-Ready, PWA & TDD Mandates
- **Touch Targets:** Every interactive button, tab trigger, overlay toggle, month pill, and timeline control enforces `min-h-[44px]`.
- **Mobile-First Layout:** Single-column default (`grid-cols-1`) on narrow viewports; progressive multi-pane cartography + dossier layout on tablet (`md:`/`lg:`) and desktop (`xl:`).
- **PWA Ready:** `public/manifest.json`, `public/sw.js`, real PNG icons (`192x192`, `512x512`, `180x180` Apple touch icon), and `appleWebApp` metadata for iOS Add to Home Screen.
- **Strict TDD:** Write failing Vitest + React Testing Library tests before implementing schemas, telemetry engines (budget math, rolling 180-day Schengen), Zustand scenario persistence/export-import, and UI views.
