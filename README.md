# Ancient & Giant Trees Index

A normalized global reference atlas of 100 documented record-breaking ancient, tallest, widest, largest-volume, and culturally iconic trees and clonal colonies across 32 countries and seven world regions. Part of the [mainindex.fun](https://mainindex.fun) network.

## Features
- **Normalized SQLite Database:** `db/seed/*.csv` compiled via Node `node:sqlite` into `db/trees.sqlite` and `src/data/trees.json` with strict `FOREIGN KEY` and `CHECK` constraints and computed rankings for height, volume, trunk diameter, and estimated age.
- **Interactive Natural Earth Map:** `TreeMap` built with `d3-geo`, `topojson-client`, and `world-atlas` with world and regional zoom.
- **Living Timeline & Scale Comparison:** `LivingTimeline` plots germination year to 2026 CE against iconic historical milestones with a Deep Time / Single-Tree zoom toggle plus true-scale height SVG vs. Statue of Liberty (`93 m`) and a 10-story building (`30 m`).
- **Side-by-Side Comparer:** `TreeComparer` compares any two trees across height, diameter, volume, age, and overlapping lifespans.
- **Eight Curated Top 10 Lists:** Tallest living trees, largest single-stem volume, oldest non-clonal individuals, widest trunks, legendary baobabs & tropical giants, ancient yews & sacred trees, oldest clonal & sprouting colonies, and California redwoods & sequoias.
- **Static SSR Prerendering:** Generates full static HTML, canonical tags, OG/Twitter tags, `sitemap.xml`, `robots.txt`, `404.html`, and JSON-LD `@graph` (`Article` + `FAQPage` + `BreadcrumbList`) for all directory, taxonomy, list, legal, and 100 tree dossier routes.

## Commands
```bash
npm run db         # Rebuild db/trees.sqlite and src/data/trees.json from db/seed/*.csv
npm run dev        # Start local Vite dev server
npm run typecheck  # TypeScript check
npm run lint       # Oxlint check
npm run test       # Run Vitest dataset & helper tests
npm run build      # Typecheck, bundle client, and SSR-prerender all routes
```

## Environment Variables
- `SITE_URL` (default: `https://treeindex.mainindex.fun`)
- `VITE_MEDIA_URL` (optional R2 CDN base; target bucket `tree-index-media`, CDN `https://tree.mainindex.fun`)
- `VITE_CONTACT_EMAIL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`
- `VITE_LANDMARK_SITE_URL`, `VITE_MOUNTAIN_SITE_URL`, `VITE_VOLCANO_SITE_URL`

## License
MIT — see [LICENSE](./LICENSE).
