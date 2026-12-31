# Device Latency Card (`ha-latency-card`)

Custom Lovelace card for Home Assistant to rank devices by command-to-state latency, inspect recent timeline spikes, and compare protocol medians (`Zigbee`, `Matter`, `Wi-Fi`).

## Features

- **Three layouts**: `ranking` (default), `timeline`, and `protocols`.
- **Mini card**: `custom:latency-mini-card` with expandable `.zoom` toggle.
- **Visual editor**: configure title, layout, illustration theme, and warning/alert ms thresholds.
- **22 languages**: built with English inline and 21 split lazy-loaded language bundles.

## Screenshots

| Ranking | Timeline | Protocols | Mini |
| --- | --- | --- | --- |
| ![Ranking](screenshots/ranking.png) | ![Timeline](screenshots/timeline.png) | ![Protocols](screenshots/protocols.png) | ![Mini](screenshots/mini.png) |
| ![Ranking dark](screenshots/ranking-dark.png) | ![Timeline dark](screenshots/timeline-dark.png) | ![Protocols dark](screenshots/protocols-dark.png) | ![Mini dark](screenshots/mini-dark.png) |

## Installation (HACS)

1. Add `https://github.com/juju35/ha-latency-card` as a custom Lovelace repository in HACS.
2. Install **Device Latency Card**.
3. Add `custom:latency-card` or `custom:latency-mini-card` to your dashboard.

## Configuration

```yaml
type: custom:latency-card
layout: ranking # ranking | timeline | protocols
warn_ms: 150
alert_ms: 400
```
