# topografiko

A simple KAEK-first tool.

Enter a **KAEK** and get:
- parcel geometry and basic parcel details
- context map view
- exports to **DXF**, **GeoJSON**, and **KML**

## What this is

`topografiko` is a lightweight web app for quick parcel lookup and practical export.
It is designed for engineering/academic workflows where you want fast parcel access and clean output files.

## Quick start

```bash
pnpm install
pnpm dev
```

Then open the app, enter a KAEK, and export what you need.

## Build / checks

```bash
pnpm check
pnpm test
pnpm build
```


## Stack

- React + TypeScript + Vite
- Leaflet
- Browser-side export logic (DXF/GeoJSON/KML)

Optional offline production-browser integration check after building: `PLAYWRIGHT_MODULE=/absolute/path/to/playwright-core/index.mjs CHROMIUM_PATH=/absolute/path/to/chromium pnpm test:browser`. Uses preinstalled tools; external cadastral/TEE/elevation services are fixtures, not live-provider verification. No standalone lint script is defined; TypeScript is not a lint substitute.
