# User Guide

Everything you need to go from this zip file to a working BLE mouse
micro:bit on your desk. Follow the sections in order the first time.

---

## 1. What's in this package

| File                    | What it is                                                                 |
| ----------------------- | -------------------------------------------------------------------------- |
| `main.ts`               | The source code. TypeScript for MakeCode. This is the firmware logic.      |
| `pxt.json`              | MakeCode project manifest. Declares dependencies + BLE security config.    |
| `README.md` / `.html`   | Short project overview — what the thing does, controls cheatsheet.         |
| `USER_GUIDE.md` / `.html` | This file. Full install + usage walkthrough.                             |
| `CHANGELOG.md` / `.html`  | Version history. Update when you ship new features.                      |
| `PUSH.md` / `.html`     | Quick reference for pushing this to GitHub by hand.                        |
| `LICENSE`               | MIT license. You can use, modify, and redistribute freely.                 |
| `.gitignore`            | Tells git to ignore build artifacts (`*.hex`, `node_modules/`, etc.).      |
| `COMMIT_MSG.txt`        | Pre-written first-commit message. Used by the push script.                 |
| `create_and_push.sh`    | One-shot script: `git init` + commit + create GitHub repo + push.          |
| `tools/build_docs.py`   | Regenerates the `.html` files from the `.md` sources.                      |

Only `main.ts` and `pxt.json` are required to build firmware — everything
else is documentation, git plumbing, or metadata.

The `.html` files are standalone (self-contained CSS, no external assets)
so you can double-click them on any OS and read them in a browser without
an internet connection.

---

## 2. What you need (hardware + accounts)

- **BBC micro:bit v2** (the v1 does not have enough RAM for the BLE HID
  stack — this will NOT work on v1).
- **USB cable** (micro-USB) to flash the board the first time.
- **Battery pack** (2×AAA JST) for untethered use.
- **A PC / Mac with Bluetooth LE** — any laptop from the last ~8 years.
- A **GitHub account** (only if you want to publish the repo).
- A **[MakeCode](https://makecode.microbit.org/)** session in your
  browser — no install needed.

---

## 3. Put the code on GitHub (optional but recommended)

This lets you import the project into MakeCode from a URL instead of
pasting files manually. Skip to **section 4** if you don't care about
GitHub.

**The easy way — one command:**

```bash
./create_and_push.sh
```

It initializes the repo, commits with `COMMIT_MSG.txt`, creates the
GitHub repo via the `gh` CLI (or prints manual instructions if `gh`
isn't installed), and pushes. Safe to re-run; it detects an existing
repo and skips the init step.

Env vars to override defaults:
```bash
GH_USER=your-handle VISIBILITY=private ./create_and_push.sh
```

**The manual way:**
```bash
cd microbit-mouse-jiggler
git init -b main
git add .
git commit -F COMMIT_MSG.txt
git remote add origin git@github.com:workshop-diy/microbit-mouse-jiggler.git
git push -u origin main
```

---

## 4. Load the code into MakeCode

You have two options. Option A is the clean one.

### Option A — Import from GitHub (needs section 3 done)

1. Go to <https://makecode.microbit.org/>.
2. Click **Import** on the home screen.
3. Click **Import URL**.
4. Paste your repo URL:
   `https://github.com/workshop-diy/microbit-mouse-jiggler`
5. Click **Go ahead!**

MakeCode reads `pxt.json`, pulls the `bluetooth-mouse` extension
automatically, and opens `main.ts` ready to flash.

### Option B — Paste the code manually

1. Go to <https://makecode.microbit.org/>.
2. **New Project** → give it a name → **Create**.
3. Switch to the JavaScript view (top bar: **Blocks ↔ JavaScript**).
4. Click the **gear icon** → **Extensions** → search for
   `blehid` or paste the URL
   `https://github.com/bsiever/microbit-pxt-blehid` → add it.
5. Delete the default code. Open `main.ts` from this package and paste
   its contents into the editor.

---

## 5. Critical: enable pairing mode in MakeCode

The default micro:bit BLE setup will NOT let a PC connect to it as a
mouse. You have to flip two settings:

1. In MakeCode, click the **gear icon** (top right) → **Project
   Settings**.
2. Scroll to the Bluetooth section. Set:
   - **No Pairing Required: anyone can connect** → **OFF**
   - **JustWorks pairing (default): pairing without security** → **ON**
3. Click **Save**.

> These two toggles mirror the `open` / `security_level` fields in
> `pxt.json`. If you imported via Option A, the values are already
> correct — but the UI toggles still need to match. MakeCode sometimes
> regenerates `pxt.json` from the UI, so setting them manually is
> belt-and-braces.

---

## 6. Flash the micro:bit

1. Plug the micro:bit into your PC via USB. It shows up as a USB drive
   called **MICROBIT**.
2. In MakeCode, click **Download**. A `.hex` file saves to your
   Downloads folder.
3. Drag the `.hex` file onto the **MICROBIT** USB drive.
4. The yellow LED on the back blinks while flashing. When it stops,
   the micro:bit reboots automatically.
5. You should see a checkmark icon on the LED matrix (the boot
   confirmation), then the screen goes dark — that's Stop mode.

On modern Chrome/Edge, MakeCode can flash over USB directly — click
**…** next to the Download button and pair the device once. Saves the
drag-and-drop step forever after.

---

## 7. Pair with your PC

### Windows

1. **Settings** → **Bluetooth & devices** → **Add device** →
   **Bluetooth**.
2. Your micro:bit shows up as something like `BBC micro:bit [zovat]`.
   The 5-letter code is printed on your board's advertised name.
3. Click it. Windows pairs silently (JustWorks).
4. It now appears as a connected mouse. No driver needed.

### macOS

1. **System Settings** → **Bluetooth**.
2. Find `BBC micro:bit [xxxxx]` in the Nearby Devices list.
3. Click **Connect**.

### Linux (bluetoothctl)

```bash
bluetoothctl
scan on
# wait for the micro:bit MAC to appear
pair XX:XX:XX:XX:XX:XX
trust XX:XX:XX:XX:XX:XX
connect XX:XX:XX:XX:XX:XX
```

---

## 8. Using it

| Input        | Mode                                        |
| ------------ | ------------------------------------------- |
| Button A     | 🛑 Stop (idle + anti-sleep wiggle every 30s) |
| Button B     | ⬛ Square                                   |
| Button A+B   | ⭕ Circle                                   |
| Shake        | 🌀 Spiral                                   |
| Logo touch   | 🥴 Drunk (random walk)                      |

Unplug USB, plug in the battery pack, slide it in your bag, done.

---

## 9. Troubleshooting

**Board doesn't show up in Bluetooth scan.**
It only advertises for a minute or two after boot. Press the reset
button on the back, then scan again within 60 seconds.

**"BBC micro:bit" appears but won't pair.**
The `open` / `security_level` settings are wrong. Go back to section 5,
fix them, re-flash. This is the #1 gotcha.

**Pairs successfully but cursor doesn't move.**
Make sure you pressed **B** (Square) or **A+B** (Circle) — the default
mode on boot is **Stop**, which only nudges once every 30 seconds.

**Cursor moves in weird loopy patterns instead of circles.**
You've got an old version of the code (the original draft had an
absolute-vs-relative-coords bug). Re-flash from the current `main.ts`.

**Battery dies fast.**
Drop `LED_BRIGHT` from 80 to 40 in `main.ts`. Avoid Drunk mode. The
micro:bit v2 on 2×AAA should give ~5–8 hours of active use and
essentially forever on standby once auto-sleep kicks in.

**I lost the pairing after re-flashing.**
Re-flashing wipes the bond keys. Remove the device from your PC's
Bluetooth settings, then pair again.

---

## 10. Customizing

Open `main.ts`. Near the top:

```ts
let steps = 36       // segments per circle revolution
let radius = 6       // circle radius in "mouse pixels"
let spiralR = 1      // starting spiral radius
const LED_BRIGHT = 80
```

Further down, the anti-sleep cadence (`stopTick >= 600`) and
auto-sleep threshold (`idleTick >= 12000`) are hard-coded magic
numbers. Both are in units of 50ms ticks — 600 = 30s, 12000 = 10min.

When you change something, flash again (section 6). No need to
re-pair.
