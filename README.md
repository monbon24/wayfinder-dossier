# The Meridian Atlas

A self-contained, zero-spin **Reference & Scenario Telemetry Atlas** for multi-year family slow-travel retirement planning (2 adults, 2 youth/teens), built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **`react-globe.gl` + Three.js**, **Zustand**, and **Zod**.

---

## What It Includes (Plain English)

1. **Interactive 3D Discovery Globe (`react-globe.gl` + Three.js)**
   - Click any of the **18 destination countries** on the globe (or via the 44px quick-jump grid) to smoothly fly the camera to that region and inspect its dossier.
   - Displays animated flight arcs connecting the stops in your active retirement scenario.
   - Toggle 5 non-restrictive **Discovery Lenses** without hiding any destination: *Workshops & Mastery*, *Thermal Spas & Wellness*, *Iconic Food Cities & Markets*, *Monthly Climate Lens*, and *Cost Tier Lens*.
2. **Country + Time-of-Year Deep Dossier (6 Tabs)**
   - **Climate & Entry:** Exact monthly metrics (avg high/low °F, rainfall days, humidity %, daylight hours, sea temp °F), US passport tourist rules, long-stay reference visas, and a 12-month comparison strip.
   - **Micro-Locations:** Side-by-side comparison of specific bases inside each country (e.g., Porto vs. Lisbon; Tokyo, Kyoto, Kanazawa & Takayama; Bangkok vs. Chiang Mai; Ho Chi Minh City vs. Da Nang).
   - **Vetted Stays:** Family-scale 2–3BR neighborhoods, serviced residences, and mid-term platforms with verified Wikimedia photographs.
   - **Mastery & Training:** Factual directory of culinary schools, metal/ring-forging studios, engineering/maker hubs, martial arts gyms, and sailing/diving certifications with age suitability and USD estimates.
   - **Dining, Spas & Excursions:** Named Michelin-starred venues, markets, thermal spas, and excursions with verified photography.
   - **Events Calendar:** Festivals, blooms, harvests, and tournaments filtered around your selected inspection month.
3. **Multi-Scenario Timeline Builder ("What-If" Engine)**
   - Switch between starter scenarios (*Europe March Launch* vs. *Asia March Launch*), or create, duplicate, rename, delete, drag-to-reorder stops, set durations (`weeks`/`months`), add repositioning flight costs, and **Export / Import JSON** backups.
4. **Non-Restrictive Budget & Rolling 180-Day Schengen Telemetry**
   - Default **$11,500/mo** income ceiling and **$8,000/mo** target spend (both editable in **Parameters**).
   - Calculates per-stop 4-line cost breakdowns, running blended monthly average, cumulative banked surplus, and an exact day-by-day **Rolling 180-Day Schengen** counter that flags >90-day windows and lists nearby non-Schengen reset hubs without blocking your edits.

---

## Annual-Sync Data & Verified Photography Pipeline

- All country records live in `src/data/countries/[slug].ts` and are validated against `src/schemas/atlas.ts` with a `lastVerified` stamp.
- Every image URL is resolved and HTTP-verified by `scripts/fetch-verified-media.mjs` against Wikipedia / Wikimedia Commons REST APIs (`src/data/verified-media.json`), with attribution and license metadata preserved.

To re-verify all 91+ photography URLs during an annual sync:
```bash
npm run sync:media
```

---

## Add to Home Screen (iPad / iPhone PWA)

1. Open the deployed Vercel URL in **Safari** on your iPad or iPhone.
2. Tap the **Share** icon.
3. Tap **Add to Home Screen** to install **Meridian Atlas** with its dark-mode obsidian & champagne app icon.

---

## Running Locally & Testing

> **Windows + Google Drive Note:** If this folder resides under `G:\My Drive\...`, copy the folder to a local NTFS drive (such as `C:\Projects\the-meridian-atlas`) before running `npm install --legacy-peer-deps`, because Google Drive's virtual `G:\` drive blocks `npm` tarball extraction in `node_modules`.

```bash
npm install --legacy-peer-deps
npm test        # Runs all Vitest schema, telemetry, store, and UI tests
npm run build   # Runs TypeScript check, ESLint, and production Next.js build
npm run dev     # Starts local development server at http://localhost:3000
```

---

## Push to GitHub & Deploy to Vercel

1. **Push to GitHub:** Create an empty repository on GitHub, add it as `origin`, and push `main`:
   ```bash
   git remote add origin https://github.com/<your-username>/the-meridian-atlas.git
   git branch -M main
   git push -u origin main
   ```
2. **Deploy to Vercel:** Import the repository at [vercel.com/new](https://vercel.com/new) (or run `npx vercel --prod` from a local NTFS directory).
