# Home Atlas Frontend Cards (`www/home-atlas`)

[English](../../../README.md) | [简体中文](../../../README.zh-CN.md) | [Modules Guide (EN)](../../../docs/MODULES.md) | [模块复用指南 (中文)](../../../docs/MODULES.zh-CN.md)

This directory contains zero-build native **ES Module Web Components** for Home Assistant Lovelace.

## Main Entrypoints (Register in HA Dashboard Resources)

| Resource URL | Custom Element Tag | Purpose |
| --- | --- | --- |
| `/local/home-atlas/floorplan/home-floorplan.js` | `custom:home-floorplan` | Interactive 3D floorplan with real-time light-field overlays, device pins, room rail, scenes, and schedules |
| `/local/home-atlas/subpage-card.js` | `custom:atlas-subpage-card` | Unified subpage host for Weather, Vacuum, Security, Energy, Mining, Network, and Printer views |
| `/local/home-atlas/vehicle-card.js` | `custom:atlas-vehicle-card` | Tesla vehicle cockpit, layered vehicle state viewer, trip log, TOU charging bills, and maintenance tracker |

## Quick Adaptation Checklist

1. Copy your own rendered floorplan image to `/config/www/floorplan/` and update the image path/pin coordinates in `floorplan/home-floorplan.js`.
2. Update entity IDs and device matching regexes in `device-bindings.mjs` and `floorplan/home-floorplan.js`.
3. If using the residential electricity ledger, copy `energy/ledger.example.json` to `energy/ledger.json` (git-ignored).
4. See [docs/MODULES.md](../../../docs/MODULES.md) / [docs/MODULES.zh-CN.md](../../../docs/MODULES.zh-CN.md) for full details.
