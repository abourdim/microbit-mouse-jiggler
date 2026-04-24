# micro:bit Mouse Jiggler & Doodler 🐭✨

A Bluetooth HID mouse built on the BBC micro:bit v2. Moves the cursor in
circles, squares, spirals, or a convincing "drunk" random walk — plus an
anti-sleep jiggle so your screen never locks.

Part productivity theater, part geometry demo, part office prank kit.

## Controls

| Input        | Mode                                        |
| ------------ | ------------------------------------------- |
| Button A     | 🛑 Stop (idle + anti-sleep wiggle)          |
| Button B     | ⬛ Square                                   |
| Button A+B   | ⭕ Circle                                   |
| Shake        | 🌀 Spiral                                   |
| Logo touch   | 🥴 Drunk (random walk)                      |

## Setup

Full step-by-step in **[USER_GUIDE.md](USER_GUIDE.md)** — covers MakeCode
import, the critical pairing-mode toggle, flashing, and per-OS pairing.

Short version:

1. Import this repo into [MakeCode](https://makecode.microbit.org/) via **Import URL**.
2. Gear icon → Project Settings → turn **"No Pairing Required"** OFF and **"JustWorks pairing"** ON.
3. Download the `.hex`, drop it on the `MICROBIT` USB drive.
4. Pair the micro:bit as a Bluetooth mouse with your PC/Mac.

## Battery tips

- LED brightness is capped at 80/255.
- Display only repaints on mode change.
- Auto-sleeps after ~10 min in Stop mode.
- Drunk mode is the thirstiest — use sparingly on AAAs.

## Tunables

Inside `main.ts`:

- `steps` (36), `radius` (6) — circle resolution & size
- `spiralR` grows to 16 before resetting
- anti-sleep cadence: `600 × 50ms ≈ 30s`
- auto-sleep threshold: `12000 × 50ms ≈ 10min`
- `LED_BRIGHT` (80) — drop to 40 for even longer runtime

## Disclaimer

Not liable for missed Slack messages, suspicious managers, or cursors
that develop a mind of their own. Use responsibly. Ish.

## License

MIT — see [LICENSE](LICENSE).
