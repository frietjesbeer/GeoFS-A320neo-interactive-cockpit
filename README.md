# A320n Cockpit

This addon brings the Airbus A320neo in GeoFS to life: a cold & dark start at the gate, a working startup and shutdown, and a redrawn 3D overhead panel you can click.

Open the **A320neo SYSTEMS** panel with the A320 button in the bottom bar.

## ⚠️ Loading takes a while

After GeoFS has loaded, the addon still needs quite some time (often half a minute or more, depending on your computer and connection). During that time it loads the A320neo cockpit model and redraws the whole overhead panel (all labels, lines and frames) in high resolution.

- Until it is done, the overhead looks like the normal GeoFS overhead. It then switches to the sharp version by itself.
- GeoFS can stutter for a moment while the panel is being built. This only happens once per session.
- The 2D panel and the startup / shutdown work right away. Only the 3D overhead needs the wait.

## What it does

**2D systems panel**
- ELEC: BAT 1 / 2, EXT PWR (only when parked on the ground)
- APU: master switch, start, APU bleed, with a realistic start (N and EGT)
- FUEL: left and right tank pumps
- ENG: MODE SEL (CRANK / NORM / IGN START), ENG MASTER 1 / 2, parking brake, with N2 and EGT for each engine
- Exterior lights and signs: beacon, nav & logo, strobe, landing, nose (taxi / T.O.), runway turnoff, seat belts, no smoking
- An ECAM memo, the same lines as on the cockpit screen
- Options: cold & dark at the gate or quick ready, allow the E key on the ground, GEMOD sounds

**Startup and shutdown**
- Engines only start with power, bleed air, fuel pressure and MODE SEL on IGN / START, just like the real procedure
- Engines spool up and down slowly, and the displays run a self test when AC power comes on

**3D cockpit**
- The real overhead buttons in the model can be clicked: BAT, EXT PWR, fuel pumps, APU, exterior lights, signs
- Pushbuttons light up with sharp legends (OFF, ON, AVAIL, FAULT), all other overhead buttons are dimmed like in the real aircraft
- The overhead panel is redrawn: all labels in a clean font, straight white lines and frames, and green lines that match the real panel

**Joystick / throttle quadrant**
- Bind ENG MASTER 1 / 2 and MODE SEL to the buttons on your quadrant (for example a TCA quadrant) in the options

## Works well with

- **GeoFS Headlights (Lights Lite)** or **GeoFS Visuals**: the light switches in the panel switch the headlights, nav, beacon and strobe lights
- **GEMOD sounds**: APU and seat belt sounds

## Using it together with GeoFS Cockpit

GeoFS Cockpit 1.9.4 and newer contain the same A320neo module. When this addon is installed, GeoFS Cockpit skips its own module automatically, so both can stay installed.

## Install

1. Install Tampermonkey
2. Install `a320n-cockpit.user.js`
3. Reload GeoFS, pick the Airbus A320neo and wait until the overhead has loaded

