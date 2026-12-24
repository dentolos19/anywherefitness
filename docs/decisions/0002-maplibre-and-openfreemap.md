# 0002. MapLibre and OpenFreeMap

- Status: Accepted
- Date: 2026-12-20

## Context

The activity map used Mapbox GL JS with the `streets-v12` style. Mapbox needs an access token, bills past its free tier, and its GL JS v2 and later is under a proprietary license. The token was the app's only secret.

## Decision

Use [MapLibre GL JS](https://maplibre.org), the open-source (BSD-3-Clause) fork of Mapbox GL JS, with the `liberty` style from [OpenFreeMap](https://openfreemap.org), which is free, needs no key or account, and has no request limits.

Alternatives considered:

- **Leaflet with OpenStreetMap raster tiles**: The OpenStreetMap tile usage policy forbids heavy use, and raster tiles look worse than vector tiles.
- **MapTiler, Stadia Maps, or Protomaps hosted tiles**: Each needs an API key and has a quota.
- **Self-hosted PMTiles on R2**: Free to serve, but means building and storing a planet or regional extract for a single map.

## Consequences

- The app has no secrets, so `.env.template`, the Worker's secret binding, and the deploy workflow's secrets step are gone.
- MapLibre 6 ships only ES modules and loads its worker from a URL, which [`map-view.tsx`](../../src/routes/track/-components/map-view.tsx) sets with Vite's `?worker&url` import.
- OpenFreeMap is a donation-funded public instance with no uptime guarantee. If it becomes unreliable, switch the style URL to a self-hosted OpenFreeMap or PMTiles style.
