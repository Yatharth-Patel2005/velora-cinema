# Velora

**[Launch Velora on Vercel ↗](https://velora-cinema-sable.vercel.app/)**

**See it from your seat.** An illustrative Ahmedabad cinema and live-event booking experience. All inventory, prices, tickets, shows and arena events are simulated. No money moves.

![Velora home](screenshots/velora.jpg)

## Try it

Open Avengers, choose Palladium and IMAX, then Explore venue. Drag to orbit, pinch or scroll to zoom, Shift-drag to pan. Pick a seat and choose View from seat. Compare adds that position to a shortlist. Switch to the keyboard-friendly map at any time. Open the gold seat summary to continue booking. The profile menu stores ticket history and allows cancellation.

![Illustrative cinema view](screenshots/seat.jpg)
![Arena overview](screenshots/arena.jpg)

## Local setup

Use Node.js 24 and npm. The main app uses Vinext, React, a Cloudflare worker and a D1 binding named DB. Development uses local SQLite storage. No credentials are required for guest mode.

```sh
npm ci
npm run build
node --import ./scripts/sites-env.mjs node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_flawless_sue_storm.sql
npm run dev
```

Apply the migration once to a fresh database. Run tests with `node --test test.mjs inventory.test.mjs`. The inventory harness executes the route against in-memory SQLite with a transactional D1 adapter.

## Architecture

- public/model.js generates coordinates, section prices, sightline estimates and contiguous groups. The centre score minimises horizontal offset with a smaller penalty for deviation from a 52° span. Preferences are stored locally.
- public/room.js lazy-loads Three.js, instantiates rounded seat components, raycasts individual instances, moves a perspective camera, and generates an animated screen texture. public/software.js projects the same scene coordinates into Canvas when WebGL is unavailable. A separate HTML seating chart supports keyboard use.
- public/main.js manages catalogue, holds, refreshments, ticket graphics and history. The optional signed-in profile uses trusted hosting identity headers. Guest identity is a random browser-local token.
- app/api/route.ts replaces holds atomically using a D1 batch and unique show/seat keys. A conditional update requires every held seat to belong to the purchaser and remain valid. Holds last five minutes after the latest change. Confirmed bookings persist until cancelled. Availability refreshes every 15 seconds.
- This demo trusts client pricing and order metadata. Production would require server-side catalogue and price validation, hardened identity, payment reconciliation, audit logs and operator integration. Do not expose the worker behind a proxy that allows spoofing identity headers.

## Evidence and rights

Operator pages for [Acropolis](https://www.pvrinox.com/cinemasessions/ahmedabad/pvr-acropolis-ahemdabad/454), [Palladium](https://www.pvrinox.com/cinemasessions/ahmedabad/pvr-palladium-mall-ahmedabad/504) and [Himalaya Mall](https://www.pvrinox.com/cinemasessions/ahmedabad/inox-himalaya-mall-ahmedabad/236). Ahmedabad listings for [Dune](https://www.pvrinox.com/moviesessions/ahmedabad/dune-part-three/35313) and [Avengers](https://www.pvrinox.com/moviesessions/ahmedabad/avengers-doomsday/35312) were checked in December 2026. Dates and classifications can change. All room geometry is invented. Infinity Vision is a concept visualisation. Actual obstructions, sightlines, accessibility routes and format specifications require venue surveys.

Original generated artwork is unofficial. No studio endorsement or commercial artwork clearance is asserted. Dune links to its [official trailer](https://youtu.be/uJqaGLmZpGo). The in-room animation and synthesised sound are original. Film and venue names belong to their respective owners. Three.js r180 and qrcode-generator by Kazuhiko Arase use MIT terms. Manrope and Barlow Condensed use SIL OFL. See licenses and public/qr.js.

## Verification limits

Desktop and 390 px layouts were inspected in remote Chromium with WebGL disabled. The screenshots show the software path. Short samples during mobile-width rain simulation measured 4–8 fps on that host. WebGL hardware performance, physical touch devices, external trailer playback and actual venue accuracy remain unverified. Stage effects are optional. The 3D format does not reproduce stereoscopic projection.

## Vercel edition

Run `node export.mjs` to generate the standalone web directory from the same UI. Vercel uses this build. It serializes local holds and orders in IndexedDB across browser tabs. This edition has no shared inventory or hosted sign-in. Use the worker build for multi-user inventory. Site identity is omitted from the GitHub mirror.
