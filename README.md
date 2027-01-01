# ha-latency-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-latency-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-latency-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-latency-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-latency-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-latency-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-latency-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-latency-card)](https://github.com/juju35/ha-latency-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-latency-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-latency-card/main/images/icon.svg" alt="Device Latency Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-latency-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

Track command-to-state latency across your Home Assistant devices and protocols.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-latency-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| Device Latency | `custom:latency-card` | The illustrated header, then one of three layouts: `ranking`, `timeline`, `protocols` |
| Device Latency Mini | `custom:latency-mini-card` | The header alone; a button unfolds the full card |

## Features

- **Sensors found by themselves**, in seconds, milliseconds or microseconds
- **Your own thresholds** for amber and red
- Visual editor for both cards
- Light and dark themes
- 22 languages, those of Home Assistant; English is used for the others
- **A header that follows the delay**: the median on a stopwatch, between the switch and the lamp, in the colour of the thresholds
- No external dependency: the scenes and the icons are drawn in SVG

### Device Latency

- **Ranking (`ranking`)**: Median and 95th percentile, then every device, the slowest first.
- **Commands (`timeline`)**: The delay of each device and its protocol.
- **Protocols (`protocols`)**: Average and maximum of each protocol.

### Device Latency Mini

- The same header, alone, 90 px high
- A detail button that unfolds the full card, and folds it back, as does a click anywhere else

## Supported integrations

| Integration | What the cards read |
|---|---|
| [Ping](https://www.home-assistant.io/integrations/ping/) | Round-trip times, found by themselves once their sensors are enabled |
| Any sensor whose name holds « latency », « ping », « rtt », « response time » or « round trip » | Delay, in the unit of the sensor; the protocol when it has a `protocol` attribute |
| Any other sensor | Named in `entities` or in `devices` |

## Prerequisites

- Home Assistant 2024.8.0 or newer.
- Sensors that already measure a delay. The card shows them, it does not time the devices itself.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-latency-card&category=plugin)

Then click **Install** and restart Home Assistant.

Or manually:

1. Go to **Settings → Marketplace → Add from link**
2. Paste `https://github.com/juju35/ha-latency-card`
3. Select **Dashboard** and click **Add**
4. Click **Install** (resource URL: `/local/community/ha-latency-card/latency-card.js`)

### Manual

1. Download `latency-card.js` and the `latency-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-latency-card/releases/latest)
2. Copy them all to `/config/www/`
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add `/local/latency-card.js` as **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Both cards have a visual editor. The options marked **YAML only** below are written in the code editor.

### Minimal

```yaml
type: custom:latency-card
```

### Full example

```yaml
type: custom:latency-card
layout: ranking
devices:
  - entity_id: sensor.hall_sensor_latency
    name: Hall Sensor
    protocol: Zigbee
  - entity_id: sensor.desk_plug_latency
    name: Desk Plug
    protocol: Matter
  - entity_id: sensor.garage_relay_latency
    name: Garage Relay
    protocol: Wi-Fi
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `title` | both | `Device Latency` | Title of the card |
| `layout` | both | `ranking` | `ranking`, `timeline` or `protocols` |
| `warn_ms` | both | `150` | Delay from which a device turns amber, in milliseconds |
| `alert_ms` | both | `400` | Delay from which a device turns red, in milliseconds |
| `entities` | both | Auto | **YAML only.** The only sensors to show, when the ones found are not the right ones |
| `devices` | both | Auto | **YAML only.** The devices, with their name and protocol (see below) |
| `illustration` | both | `true` | The illustrated header; `false` for a classic header with a round icon |
| `animations` | both | `true` | At each new median, the finger presses, the signal leaves the switch, the lamp lights up and the hand stops on the measure, once. `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | `auto` (night with a dark theme, day with a light theme), `day` or `night` |
| `zoom` | mini | `true` | Detail button at the top right: unfolds the full card and back (`false` removes it) |

### Keys of a device (`devices`)

| Key | Default | Description |
|---|---|---|
| `entity_id` | — | The sensor of the delay |
| `name` | that of the sensor | Name |
| `protocol` | that of the sensor | Protocol, to gather the devices |
| `ms` | — | Delay written by hand, without a sensor |

## Screenshots

### Animations

At each new median, the signal goes from the switch to the lamp and the hand stops on the measure:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-latency-card/main/screenshots/signal.gif" alt="at each new median, the signal goes from the switch to the lamp and the hand stops on the measure, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-latency-card/main/screenshots/signal-dark.gif" alt="at each new median, the signal goes from the switch to the lamp and the hand stops on the measure, dark" width="380"> |

### Device Latency

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-latency-card/main/screenshots/ranking.png" alt="Device Latency, ranking, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-latency-card/main/screenshots/ranking-dark.png" alt="Device Latency, ranking, dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-latency-card/main/screenshots/timeline.png" alt="Device Latency, commands, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-latency-card/main/screenshots/timeline-dark.png" alt="Device Latency, commands, dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-latency-card/main/screenshots/protocols.png" alt="Device Latency, protocols, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-latency-card/main/screenshots/protocols-dark.png" alt="Device Latency, protocols, dark" width="380"> |

### Device Latency Mini

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-latency-card/main/screenshots/mini.png" alt="Device Latency Mini, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-latency-card/main/screenshots/mini-dark.png" alt="Device Latency Mini, dark" width="380"> |

## How it works

Every delay is converted to milliseconds before it is ranked. Hidden, diagnostic and configuration entities are left aside unless they are named in the options.

The card is redrawn only when something it shows has changed: the other updates of Home Assistant cost nothing, and the page never scrolls by itself.

## Development

```bash
npm ci
npm run build
npm run check
npm test
```

The screenshots are rendered by the **Screenshots** workflow (`npm run screenshots`): do not commit them by hand.

### Releasing

1. Bump `version` in `package.json` and run `npm install` for `package-lock.json`
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-latency-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`)

## Translations

The cards follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски (Serbian, Cyrillic) | `sr` |
| Srpski (Serbian, Latin) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-latency-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
