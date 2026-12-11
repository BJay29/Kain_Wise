# KainWise — Eat Smart. Spend Wise.

Frontend for **KainWise**, a budget-aware and nutrition-informed Filipino meal recommendation web app.
Built with **JavaScript (React + Vite)** as an installable, offline-capable **Progressive Web App (PWA)**.

## Run it

```bash
npm install
npm run dev        # development server → http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve the production build (PWA + offline mode active) → http://localhost:4173
```

The service worker is registered only in production builds (`npm run build` + `npm run preview`). Use those to test install and offline mode.

## Demo accounts (password `demo123`)

| Role | Email |
| --- | --- |
| Meal seeker | user@kainwise.ph |
| Carinderia owner | merchant@kainwise.ph |
| Administrator | admin@kainwise.ph |

Searching works without an account. All data is saved to `localStorage`. Use **Admin → Reset demo data** to restore the defaults.

## Pages

| Route | Feature |
| --- | --- |
| `/` | Home: hero budget search, modules, sulit meals, popular recipes |
| `/finder` | Smart Meal Finder: budget, people, meal type, diet, allergens, location; Cook / Buy / All |
| `/cook` | Cook at Home: pantry manager + recipe matching with missing-ingredient cost |
| `/recipe/:id` | Recipe details: scaled ingredients, cost breakdown, budget status, nutrition, allergens, steps, cook-vs-buy |
| `/buy` | Buy a Meal: areas, carinderia list, meal results |
| `/meal/:id`, `/carinderia/:id` | Meal and carinderia details, price source/date, feedback and reviews |
| `/compare` | Cook vs Buy comparison (cost + time) |
| `/favorites` | Saved meals (login required) |
| `/login`, `/register` | Auth (user or merchant sign-up) |
| `/merchant` | Merchant dashboard: menu, prices, availability, profile, feedback |
| `/admin` | Admin dashboard: ingredient prices, merchant verification, reports, recipes, users, activity log |

## Project structure

```
public/            manifest.webmanifest, sw.js (service worker), icons
src/
  data/            seed data: ingredients + prices, recipes, carinderias + menus
  lib/engine.js    recommendation engine (filters → ranking → reasons), cost calculator
  lib/format.js    peso/date/quantity formatting, price freshness
  context/         global state (swap localStorage setters for API calls later)
  components/      layout, cards, preference panel, UI kit, icons
  pages/           one file per screen
  styles.css       design system (palette + typography from the project spec)
```

## Connecting a backend later

All data reads and writes go through `src/context/AppContext.jsx`. To connect the real backend (Next.js API + PostgreSQL/Supabase), replace its `usePersistent` state and setters with API calls. No changes are needed in the pages.
