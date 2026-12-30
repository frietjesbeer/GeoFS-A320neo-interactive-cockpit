# A32x Pro

<img width="1862" height="987" alt="Screenshot 2026-12-30 at 14 29 33" src="https://github.com/user-attachments/assets/641a5a66-2367-41dc-a1c2-d315f9973ec5" />


A32x Pro brings the Airbus A320neo in GeoFS to life. You start cold and dark at the gate and run a real startup and shutdown. You fly with a redrawn 3D cockpit you can click, a working MCDU, ECAM warnings and a proper FMA.

Open the **A320neo SYSTEMS** panel with the A320 button in the bottom bar. The switch just right of that button is **potato mode**.

It works on its own: it needs no other add-on and reads none.

## Loading takes around half a minute

The 2D panel and the startup / shutdown work right away. The 3D cockpit is built automatically after GeoFS has loaded, and that often takes half a minute or more. GeoFS keeps running meanwhile. This happens once per session.

You can switch the automatic build off with "Load the 3D cockpit at start" in the panel options. Then use **LOAD 3D COCKPIT** when you want the 3D cockpit.

## Potato mode

The switch next to the A320 button gives more fps when you need it, for example on a heavy final approach. When it is on:
- shadows are kept only near the aircraft
- anti-aliasing is off
- terrain detail is a little coarser
- the render resolution is 80 %
- the lower ECAM refreshes less often

Switch it off and everything goes back to how it was. The same switch is in the panel options.


## What it does

### Startup and shutdown
- Engines only start with power, bleed air, fuel pressure and MODE SEL on IGN / START, like the real procedure.
- Engines spool up and down slowly.
- The displays run a self test when AC power comes on.
- Generators stay online during reverse thrust.
- ADIRS: set the IRs to NAV and wait 2.5 minutes for the alignment. Until then the PFD shows the ATT / HDG flags, and the ECAM shows IRS IN ALIGN.

### 2D systems panel
- **Systems:**
  - ELEC: BAT 1 / 2, EXT PWR (only when parked)
  - ADIRS: IR 1 / 2 / 3
  - APU: master switch, start, bleed, with N and EGT
  - FUEL: tank pumps
  - ENG: MODE SEL, ENG MASTER 1 / 2, parking brake
  - Exterior lights and signs
  - FCU: HDG-V/S / TRK-FPA
- **ECAM memo:** the same lines as on the cockpit screen.
- **Options:**
  - cold & dark or quick ready
  - the E key on the ground
  - loading the 3D cockpit at start
  - ECAM chimes
  - potato mode
  - joystick bindings for ENG MASTER and MODE SEL
  - pedestal colour

### 3D cockpit
- **Overhead:** redrawn in high resolution, with lit pushbuttons you can click. The ADIRS knobs turn.
- **Pedestal:**
  - ENG MASTER levers, MODE SEL and the parking brake move.
  - Thrust levers follow your quadrant.
  - The rudder pedals follow your rudder.
- **7-segment displays:**
  - RMP: COM 122.800 / 122.950, or the COM 1 frequency you set in GeoFS's radio.
  - Transponder: squawk 2000.
  - Rudder trim and baro.
  - FCU: speed or Mach, heading, altitude and V/S, always exactly the values set in GeoFS's autopilot. No other autopilot add-on is needed.
- **Lower ECAM:** all system pages. They are chosen automatically, or you pick them with the ECAM keys (CLR, ALL, RCL).
- **ISIS:** standby horizon, speed and altitude.
- **Clock:** CHR (with CHR and RST buttons), UTC, and ET (flight time).
- **LDG GEAR lights:** green triangles when the gear is down and locked, red UNLK while it is in transit.
- **Engine fans:** spin with N1, with blur at high power.

### MCDU (both pedestal screens)
- **How to use it:** click the keys, or type on your keyboard after clicking a key. Esc gives the keyboard back to GeoFS.
- **INIT:** FROM/TO, ALTN, flight number, cost index, cruise level, ZFW and block fuel. INIT REQUEST takes the airports from GeoFS's flight plan.
- **PERF:** all phases.
  - TAKE OFF: V1, VR, V2, flaps / THS, FLEX, THR RED / ACC.
  - APPR: QNH, wind, VAPP / VLS, minimums, CONF 3 or FULL.
- **F-PLN:** GeoFS's flight plan in Airbus style.
  - Insert a point with the left key, or delete it with CLR.
  - Set speed / altitude constraints with the right key.
  - Every change goes straight into GeoFS's flight plan.
- **DIR TO**, **FUEL PRED** and **PROG**.

### ECAM warnings
- **Red warnings and amber cautions,** with the actions in cyan. For example: CONFIG, gear not down, generators, bleeds, packs, fuel pumps, hydraulics and AP OFF.
- **Chimes:** a single chime for a caution, a repetitive chime for a warning, and the cavalry charge for an autopilot disconnect.
- **ECAM keys:**
  - CLR acknowledges.
  - RCL shows acknowledged alerts again.
  - **T.O CONFIG** tests the take-off configuration.

### PFD
- **FMA:** thrust, vertical and lateral modes, approach and AP / FD / A/THR. A new mode is boxed for 10 seconds.
- **On the speed tape:**
  - V1, VR and V2 from the MCDU.
  - In flight, green dot / S / F for the flap lever.
- **LVR CLB** flashes at the thrust reduction altitude.

### TRK mode
With TRK selected, the heading box is a ground track and NAV flies over the line instead of drifting beside it. The autopilot flies the wind correction angle itself.

## Notes
- Only active in the Airbus A320neo.
- If you also use GeoFS Cockpit, it leaves the A320neo to A32x Pro.
- The F, S, green dot and VLS speeds and the V-speed suggestions are rules of thumb, not the real tables.
