# Contributing

Thanks for helping. Bug reports, ideas and pull requests are all welcome.

## Setup

You need Node 22.14 or later and pnpm (`corepack enable` gets you the right version).

```sh
pnpm install
pnpm dev
```

Before opening a pull request:

```sh
pnpm lint
pnpm test
pnpm build && pnpm check
```

## Where things are

Everything is under `src/`. The [architecture notes](docs/ARCHITECTURE.md) explain each decision, and [the coordinate system](docs/COORDINATE_SYSTEM.md) explains how latitude, longitude and elevation become positions in the scene.

- `terrain/`: heightmap decoding, the height field, the one elevation ↔ world mapping, surface maps
- `scene/`: the three.js scene (terrain, route, markers, camera, lighting)
- `expedition/`: the climb (a pure reducer), route data, pacing, air, share links
- `discover/`: peaks, landmarks and history, each with a source
- `weather/`: the Open-Meteo request and interpolation
- `ui/`: the panels and the HTML fallback
- `downhill/`: Everest Downhill, with its simulation kept apart from React and three.js

## Facts need sources

Everything on the map is meant to be checkable.

- A new peak or landmark needs coordinates and an elevation from a source you link to. The tests require peaks to sit within 400 m of a summit in the terrain, and landmarks within 400 m of the route, in climbing order.
- History entries say only what their linked page says, in your own words. Don't paste text from the source.
- If a number is an estimate, say so in the UI, as the camps derived from the terrain do.

## Data licences

The heightmaps are Copernicus GLO-30 data, and the credit and liability notice must stay wherever they are shown or shipped. See [NOTICE.md](NOTICE.md). Don't add data, images or fonts unless their licence allows redistribution, and add them to NOTICE.md when you do.

## Branches

- `development` is where work lands. Open pull requests against it.
- `main` is what's live. It only changes through a pull request from `development`, squash merged, once CI passes.
