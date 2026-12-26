# A320n Cockpit

This addon brings the Airbus A320neo in GeoFS to life: a cold & dark start at the gate, a working startup and shutdown, and a redrawn 3D cockpit you can click.

Open the **A320neo SYSTEMS** panel with the A320 button in the bottom bar.

##  Loading takes around half a minute

The 2D panel and the startup / shutdown work right away. The 3D cockpit is built automatically after GeoFS has loaded (you can switch that off with "Load the 3D cockpit at start" in the panel options and use **LOAD 3D COCKPIT** instead). Building it takes a while, often half a minute or more, and GeoFS can stutter for a moment. This only happens once per session.

## What it does

**2D systems panel**
- ELEC: BAT 1 / 2, EXT PWR (only when parked on the ground)
- ADIRS: IR 1 / 2 / 3 (OFF / NAV / ATT)
- APU: master switch, start, APU bleed, with a realistic start (N and EGT)
- FUEL: left and right tank pumps
- ENG: MODE SEL (CRANK / NORM / IGN START), ENG MASTER 1 / 2, parking brake, with N2 and EGT for each engine
- Exterior lights and signs
- An ECAM memo, the same lines as on the cockpit screen
- Options: cold & dark at the gate or quick ready, allow the E key on the ground, load the 3D cockpit at start, joystick bindings for ENG MASTER and MODE SEL, pedestal colour

**Startup and shutdown**
- Engines only start with power, bleed air, fuel pressure and MODE SEL on IGN / START, like the real procedure
- Engines spool up and down slowly; the displays run a self test when AC power comes on
- ADIRS: set the IRs to NAV and wait for the alignment (2.5 minutes). Until then the PFD shows the ATT / HDG flags and the ND "MAP NOT AVAIL"; the ECAM shows IRS IN ALIGN

**3D cockpit**
- Overhead panel redrawn in high resolution, with lit pushbuttons you can click: fuel pumps, X FEED, CTR TK, MODE SEL, HYD pumps and PTU, GEN 1 / 2, APU GEN, BUS TIE, packs, engine bleeds, RAM AIR, HOT AIR, IR / ADR, anti-ice, probe / window heat, APU, batteries, EXT PWR, exterior lights and signs; the ADIRS knobs turn
- Pedestal redrawn: ENG MASTER levers and MODE SEL knob move, thrust levers follow your quadrant, parking brake handle
- 7-segment displays: RMP frequencies, transponder, rudder trim, FCU (speed, heading, altitude, V/S) and baro
- Lower ECAM (system display): ENG, BLEED, PRESS, ELEC, HYD, FUEL, APU, COND, DOOR, WHEEL, F/CTL, CRUISE and STATUS pages, chosen automatically (APU start, engine start, flight controls check, takeoff, gear down) or with the ECAM keys; CLR, ALL and RCL work
- Engine fans spin with N1, with blur at high power
- Pedestal colour can be set with R / G / B sliders in the panel

## Notes
- Only active in the Airbus A320neo.
- Works on its own; it does not need any other addon.
