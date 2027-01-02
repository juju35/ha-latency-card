# Changelog

## 1.1.1 - 2027-01-02

### Fixes
- After a change in the editor, the card no longer stays empty for a few seconds
- A chosen sensor that is not in a unit of time, or is negative, is no longer read as milliseconds

## 1.1.0 - 2027-01-01

### Features
- **The header moves**: at each new median, the finger presses, the signal leaves the switch, the lamp lights up and the hand stops on the measure, once.
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

## 1.0.0 - 2026-12-31

### Features
- **Device Latency card (`custom:latency-card`)** with three layouts: ranking (`ranking`), commands (`timeline`), protocols (`protocols`).
- **Device Latency Mini card (`custom:latency-mini-card`)**: the illustrated header alone, and a button that unfolds the full card; a click anywhere else folds it back.
- **Sensors found by themselves**, in seconds, milliseconds or microseconds.
- **Your own thresholds** for amber and red.
- **Visual editor** for both cards, light and dark themes, 22 languages.
- **A header that follows the delay**: the median on a stopwatch, between the switch and the lamp, in the colour of the thresholds.
