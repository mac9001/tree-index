# AGENTS.md: Ancient & Giant Trees Index

Rules for any agent (Claude, Gemini, other). Shared project knowledge, pipelines and tool gotchas live in **https://github.com/mac9001/agent-code** (start with its `AGENTS.md`, then `docs/sites/`). This file holds only what is specific to this repo.

## Working rules
- One open PR per repo: add to it instead of opening new ones, push rarely (every push triggers a build). Tell Maciej when the batch is ready; do not merge unless he says so.
- No secrets in git. Ask before spending credits, posting socially, or changing domains/DNS.
- Future AI/media assets: **dark backgrounds** matching `#08100b` / `#101b14`, **no baked-in words** (English names only), and inspect generated images by eye before publishing.

## This repo
Normalized global atlas of 100 documented record-breaking ancient, tallest, widest, largest-volume, and culturally iconic trees and clonal colonies. Vite + React + TypeScript + `d3-geo`/`topojson-client`/`world-atlas`, deployed as static assets on Cloudflare Workers (`wrangler.jsonc`, `previews: {}`). Hub id: `trees`. Package & Worker name: `tree-index`. Default `SITE_URL`: `https://treeindex.mainindex.fun`.

## Commands
`npm run db`, `dev`, `typecheck`, `lint`, `test`, `build`. Per-route OG/Twitter tags, canonicals, `sitemap.xml`, `robots.txt`, `404.html`, and JSON-LD `@graph` (`Article`, `FAQPage`, depth-4 `BreadcrumbList`) are generated in `scripts/prerender.mjs`.

## Dataset & Schema
Normalized CSV seeds live under `db/seed/`: `regions.csv` (7), `species_groups.csv` (10), `record_types.csv` (6), `statuses.csv` (4), `countries.csv` (32), `trees.csv` (100 ranked specimens), and `tree_crosslinks.csv` (links to Landmark Index, Mountain Index, and Volcano Index). `scripts/build-db.mjs` enforces foreign keys and `CHECK` constraints via Node 22+ `node:sqlite`, computes height, volume, diameter, and age rankings, and writes `db/trees.sqlite` and `src/data/trees.json`.

## Media & R2 Target
- Target R2 bucket: `tree-index-media`
- Proposed CDN base: `https://tree.mainindex.fun`
- Helper: `src/lib/media.ts` reads `VITE_MEDIA_URL` and returns `null` when unset so zero broken `<img>` or `<video>` elements render before R2 provisioning.

## Env
Build-time env: `SITE_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_MEDIA_URL`, `VITE_LANDMARK_SITE_URL`, `VITE_MOUNTAIN_SITE_URL`, `VITE_VOLCANO_SITE_URL`. About, Contact, Privacy, and Terms pages exist for AdSense readiness.
