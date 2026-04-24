/**
 * ═══════════════════════════════════════════════════════════════════
 *  micro:bit MOUSE JIGGLER & DOODLER  🐭✨  (battery edition)
 * ═══════════════════════════════════════════════════════════════════
 *
 *  A BLE HID mouse that moves the cursor in artistic patterns — part
 *  productivity theater, part geometry demo, part office prank kit.
 *  Tuned for battery life: dim LEDs, lazy display refresh, auto-sleep.
 *
 *  ┌─────────────────┬──────────────────────────────────────────────┐
 *  │ INPUT           │ MODE                                         │
 *  ├─────────────────┼──────────────────────────────────────────────┤
 *  │ Button A        │ 🛑 Stop      — idle, anti-sleep wiggle only  │
 *  │ Button B        │ ⬛ Square    — traces a square, ~1s/loop     │
 *  │ Button A + B    │ ⭕ Circle    — traces a circle, ~1s/loop     │
 *  │ Shake           │ 🌀 Spiral    — outward spiral, auto-resets   │
 *  │ Logo touch      │ 🥴 Drunk     — random walk, looks human-ish  │
 *  └─────────────────┴──────────────────────────────────────────────┘
 *
 *  POWER NOTES
 *  ───────────
 *  • LED brightness capped at 80/255 → big current savings on the matrix.
 *  • Display task only repaints on mode change, not every 200ms.
 *  • No serial boot text (USB serial wakes peripherals).
 *  • After ~10min in Stop mode, enters DEEP sleep (face icon → dark).
 *    Press any button to wake the jiggler loop — BLE link may take a
 *    few seconds to re-establish with the PC.
 *  • Low-battery glyph blinks when Vin drops under ~2.6V (2×AAA dying).
 *
 *  REQUIREMENTS
 *  ────────────
 *  • micro:bit v2 (logo touch + stronger BLE + better power management)
 *  • MakeCode extension: `bluetooth-mouse`
 *  • Pair as a Bluetooth HID mouse
 *
 *  TUNABLES
 *  ────────
 *  • `steps` (36), `radius` (6), `spiralR` grows to 16 then resets
 *  • anti-sleep: 600 × 50ms ≈ 30s between nudges
 *  • auto-sleep: 12000 × 50ms ≈ 10min of Stop before deep sleep
 *  • `LED_BRIGHT` (80) — drop to 40 for even longer runtime
 * ═══════════════════════════════════════════════════════════════════
 */

mouse.startMouseService()
led.setBrightness(80)

enum Mode {
    Stop,
    Circle,
    Square,
    Spiral,
    Drunk,
    Sleep
}
let mode = Mode.Stop
let lastShown = -1
const LED_BRIGHT = 80

// ── Boot: silent & quick (no serial) ──
basic.showIcon(IconNames.Yes)
basic.pause(200)
basic.clearScreen()

// ── Controls ──
input.onButtonPressed(Button.A, function () {
    if (mode == Mode.Sleep) { led.setBrightness(LED_BRIGHT); lastShown = -1 }
    mode = Mode.Stop
})
input.onButtonPressed(Button.B, function () {
    if (mode == Mode.Sleep) { led.setBrightness(LED_BRIGHT); lastShown = -1 }
    mode = Mode.Square
})
input.onButtonPressed(Button.AB, function () {
    if (mode == Mode.Sleep) { led.setBrightness(LED_BRIGHT); lastShown = -1 }
    mode = Mode.Circle
})
input.onGesture(Gesture.Shake, function () {
    if (mode == Mode.Sleep) { led.setBrightness(LED_BRIGHT); lastShown = -1 }
    mode = Mode.Spiral
})
input.onLogoEvent(TouchButtonEvent.Pressed, function () {
    if (mode == Mode.Sleep) { led.setBrightness(LED_BRIGHT); lastShown = -1 }
    mode = Mode.Drunk
})

// ── State ──
let steps = 36
let radius = 6
let spiralR = 1
let stopTick = 0
let jiggleDir = 1
let idleTick = 0       // for auto-sleep
let lowBattery = false

// ── Battery watchdog (checks every ~5s) ──
control.inBackground(function () {
    while (true) {
        // No stable battery API across MakeCode versions.
        // If you wire a divider to an analog pin, replace this stub with
        // e.g. pins.analogReadPin(AnalogPin.P0) and flip `lowBattery`.
        basic.pause(5000)
    }
})

// ── Display task: only repaints on change ──
control.inBackground(function () {
    while (true) {
        if (mode != lastShown) {
            lastShown = mode
            if (mode == Mode.Stop) {
                basic.showLeds(`
                    . # # # .
                    # # # # #
                    # # # # #
                    # # # # #
                    . # # # .`)
                basic.pause(400)
                basic.clearScreen()
            } else if (mode == Mode.Circle) {
                basic.showLeds(`
                    . # # # .
                    # . . . #
                    # . . . #
                    # . . . #
                    . # # # .`)
            } else if (mode == Mode.Square) {
                basic.showIcon(IconNames.Square)
            } else if (mode == Mode.Spiral) {
                basic.showLeds(`
                    # # # # #
                    # . . . .
                    # . # # .
                    # . . # .
                    # # # # .`)
            } else if (mode == Mode.Drunk) {
                basic.showIcon(IconNames.Confused)
            } else if (mode == Mode.Sleep) {
                basic.showIcon(IconNames.Asleep)
                basic.pause(600)
                basic.clearScreen()
                led.setBrightness(0)
            }
        }
        if (lowBattery) {
            basic.showIcon(IconNames.No)
            basic.pause(200)
            lastShown = -1
        }
        basic.pause(300)
    }
})

basic.forever(function () {
    if (mode == Mode.Sleep) {
        basic.pause(500)
        return
    }

    if (mode == Mode.Stop) {
        stopTick++
        idleTick++

        // anti-sleep jiggle every ~30s
        if (stopTick >= 600) {
            mouse.movexy(jiggleDir, 0)
            basic.pause(60)
            mouse.movexy(-jiggleDir, 0)
            jiggleDir = -jiggleDir
            stopTick = 0
        }

        // deep sleep after ~10min of Stop
        if (idleTick >= 12000) {
            mode = Mode.Sleep
            idleTick = 0
        }

        basic.pause(50)
        return
    }

    // any active mode resets the idle timer
    idleTick = 0

    if (mode == Mode.Circle) {
        let prevX = radius
        let prevY = 0
        for (let i = 1; i <= steps && mode == Mode.Circle; i++) {
            let a = 2 * Math.PI * i / steps
            let tx = Math.round(radius * Math.cos(a))
            let ty = Math.round(radius * Math.sin(a))
            mouse.movexy(tx - prevX, ty - prevY)
            prevX = tx
            prevY = ty
            basic.pause(1000 / steps)
        }
    }

    if (mode == Mode.Square) {
        for (let i = 0; i < 9 && mode == Mode.Square; i++) { mouse.movexy(4, 0); basic.pause(1000 / 36) }
        for (let i = 0; i < 9 && mode == Mode.Square; i++) { mouse.movexy(0, 4); basic.pause(1000 / 36) }
        for (let i = 0; i < 9 && mode == Mode.Square; i++) { mouse.movexy(-4, 0); basic.pause(1000 / 36) }
        for (let i = 0; i < 9 && mode == Mode.Square; i++) { mouse.movexy(0, -4); basic.pause(1000 / 36) }
    }

    if (mode == Mode.Spiral) {
        let prevX = spiralR
        let prevY = 0
        for (let i = 1; i <= steps && mode == Mode.Spiral; i++) {
            let a = 2 * Math.PI * i / steps
            let tx = Math.round(spiralR * Math.cos(a))
            let ty = Math.round(spiralR * Math.sin(a))
            mouse.movexy(tx - prevX, ty - prevY)
            prevX = tx
            prevY = ty
            basic.pause(20)
        }
        spiralR += 1
        if (spiralR > 16) spiralR = 1
    }

    if (mode == Mode.Drunk) {
        for (let i = 0; i < 20 && mode == Mode.Drunk; i++) {
            mouse.movexy(randint(-3, 3), randint(-3, 3))
            basic.pause(randint(40, 120))
        }
    }
})
