# Alpine Rally

Open [flat-race/index.html](flat-race/index.html) in a current WebGL 2 browser with an internet connection. No build step is needed to drive. Select a road, time and quality preset, then press **PLAY**. Press **Q** to start the engine. Escape pauses the run. Resume, restart or return to the main menu from there. Changing the graphics preset reloads the page.

The 1.95 km circuit starts with roughly 440 m of open road before a sweeping left. Brake early on wet asphalt. The technical return has a pair of hairpins. The heading-up map draws the course from the terrain spline, highlights the next stretch in amber and divides each lap into eight equal sectors. The cyan lines mark sector boundaries. The white line at the car shows travel direction. The last sector wraps back to the start.

| Key | Action |
| --- | --- |
| W or ↑ | Accelerate |
| A / D or ← / → | Steer |
| C | Toggle cockpit and chase cameras |
| Shift (either) + throttle | Nitro injection |
| Q | Start or stop the engine |
| Space | Rear handbrake and close camera override |
| S or ↓ | Brake to a stop, release and press again to reverse |
| R | Reset the vehicle and clear tire marks |
| Escape | Pause or resume |
| F3 | Toggle drivetrain, steering, slip, camera and rendering data |

Play unlocks Web Audio. Q starts the V8 or switches it off while coasting. Open **Effects & audio** for mute and master, engine and environment levels. The chase camera moves from about 6.1 m and 65° to 7.8 m and 75° above 100 km/h. Obstructions shorten the boom. Space overrides the wide view. To initiate a slide, briefly pull the handbrake while turning at speed, release it, then countersteer and ease back onto the throttle.

The time selector changes the light over one course. Auto adjusts resolution. Low favors frame rate on integrated graphics. Medium uses more detailed trees and higher resolution. High adds ambient occlusion, headlight shadow maps and local screen-space reflections. Ultra also increases terrain sampling, shadow resolution and particle capacity.

## Driving model

The 1,840 kg car has a 2.88 m wheelbase, 1.67 m track and 0.369/0.389 m front/rear rolling radii. A fixed 120 Hz loop integrates planar momentum and yaw. Wheel torque, brake torque, tire slip, steering geometry, tire load and the available grip determine forces. The front wheels use Ackermann geometry. At low speed the rack reaches 44°. At high speed a grip-dependent limit uses wheelbase, available lateral acceleration and speed squared. Drivers can use more opposite lock while sliding. Turn-in and return time constants are 40–50 ms and 80 ms. The visuals interpolate completed physics poses.

The six-speed automatic drives the rear wheels through a 3.55 final drive. Peak torque is 862 Nm, peak power about 696 hp and redline 7,500 rpm. A soft governor reduces power between 73 and 76 m/s. The tire solver shares grip between braking, acceleration and cornering. Rear lock blends toward sliding friction, then releases progressively. The solver limits wheel slip during acceleration and approximates torque converter behavior.

Each contact blends its friction coefficient toward the current surface over about 42 ms. Cornering coefficients are 1.20 on dry asphalt, about 0.80 on wet asphalt, 0.72 in deep puddles, 0.65 on gravel, 0.56 on dirt and 0.54 on grass. Wet grass approaches 0.31. Drive and braking compete with cornering within the shared friction circle. Wheel contacts distinguish gravel, dirt and grass. Rear slip reduces transmitted torque under power. The handbrake locks the rear wheels independently of the service brakes. Clear asphalt disables standing water by default. Enable Puddles under Effects to test wet asphalt.

A swept contact margin with normal and tangential impulses handles trunks and boulders. Body roll and pitch are spring-damper approximations. The simulation does not model rollover, damage, individual tire temperatures or full 3D chassis dynamics. Water depth drives resistance, wet tracks and pooled spray. The lens holds at most twelve refractive drops.

## Rendering and assets

The game uses a single Three.js WebGL 2 composer, floating-point intermediate buffers, adaptive exposure, selective bloom and filmic SDR output. Reflections combine environment lighting, planar mirrors, simplified paint rays and local screen-space samples on higher presets. Browser output is sRGB. It does not require a physical HDR display.

- [Three.js 0.185.0 and matching addons](https://github.com/mrdoob/three.js/tree/r185) are loaded from jsDelivr under the [MIT license](https://github.com/mrdoob/three.js/blob/r185/LICENSE). Copyright © 2010–2026 three.js authors.
- [Belfast Sunset Pure Sky](https://polyhaven.com/a/belfast_sunset_puresky) from Poly Haven is the evening HDR panorama, used under [CC0](https://polyhaven.com/license).
- The modified car uses [ASH / 71 — Supercharged American Muscle Car](https://willitblender.dev/assets/27bc5554-51bf-451f-8a21-db3730c6d535), distributed under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The GLB is embedded in the HTML as base64 so it also works from a local file. Three.js GLTFLoader loads it, then the game adapts the paint, grille, headlamp covers, rims, exhaust, throttle plates and wheel pivots. It is a custom hardtop inspired by the reference, without factory CAD data.
- Web Audio generates six engine sample bands, supercharger whine and environmental sounds. No commercial engine recordings are included.

## Regression tests

Run `npm install` and `npm test` in this directory with Node.js. The development dependency pins the same Three.js release as the browser. [The tests](tests/physics.cjs) exercise the solver from the game on a flat test pad with controlled surface inputs. They check stationary steering, full lock, response, turning radius, reverse, a lane change, cornering under power and braking, surface grip, frame pacing, steering release, drift recovery, acceleration, top speed and a high-speed obstacle impact. The suite also measures straight coverage and curvature on the game spline and checks full-throttle steering recovery in both directions.

For the optional [Edge smoke test](tests/browser.cjs), install Playwright Core locally with `npm install --no-save --package-lock=false playwright-core` and run `node tests/browser.cjs` with Edge installed. The test uses the live CDN. Set CAPTURE to an existing directory for screenshots. This helper is independent of the game runtime.

### Nitro and handling checks

Hold either Shift with throttle. The bottle lasts six seconds, waits two seconds and refills over fifteen seconds. After emptying it, release Shift and allow at least 12% to refill. Both brakes cancel injection. The extra crankshaft torque ramps to at most 65% of engine output or 145 kW, whichever is lower. The drivetrain reduces injection as cornering consumes grip. A traction-limited launch may see little speed benefit. Use long asphalt straights.

F3 shows actual path radius from velocity and acceleration, axle torque, added engine power, peak contact utilization and loads in left front, left rear, right front, right rear order. The engine volume controls the air valve, hiss, blower and engine layers.

Run `node tests/cornering.cjs flat-race/index.html` with Node and the development dependencies. The test holds speed by rescaling velocity without changing direction and disconnects drive torque on a flat pad. Each row gives the wet-road flag, km/h, entry radius and yaw rate over the first half second, radius and yaw rate over seconds three to four, maximum drift, final steering angle, mean lateral acceleration in the last second, front and rear slip angles, total available grip and milliseconds to reach 0.1 g, and peak contact utilization at the last step. Units are meters, degrees, seconds and newtons.

### Handling and cockpit

Choose Clear asphalt and check Sport handling to model dry performance tires (1.38 peak friction versus 1.20 standard). This is optional game tuning. It increases the contact force envelope without raising the longitudinal drive or brake limits. Add --sport to the cornering test command for the same setting. Wet asphalt has reduced grip. The first bend near 520 m has an 86 m radius and would take 1.32 g at 120 km/h. Slow before entry.

Positive local lateral velocity and yaw point right in this solver. At speed the controller requests curvature from lateral acceleration and longitudinal speed squared. The wheelbase and inverse nonlinear tire response provide the nominal rack angle. Yaw error and opposite lock adjust that command. The chassis responds only to contact forces. The handbrake spends a finite torque impulse on each rear hub, including any torque needed to oppose spin-up from road contact.

The driver view uses a 14:1 steering ratio and 540 degrees of rim rotation either way. At high lock the palms slide around the rim. A two-link geometric solve positions the elbows. A shift takes 0.50 s including 0.18 s reach and 0.11 s lever motion. The instruments update each frame. Three cockpit mirrors use individual reflection cameras and render targets, limited by the quality setting and frame rate. The cabin is excluded from those passes.

### Disc brakes and drift help

The 400/370 mm rotors use 10.5 MPa peak hydraulic pressure, opposing piston areas of 29.5/16.5 cm² per side, 0.406 pad friction and 162/148 mm effective radii. Per-wheel torque is twice pressure times area times pad friction times effective radius. Pressure approaches demand with a 40 ms time constant. The controller reserves more rear grip during cornering and reduces pressure when signed slip exceeds its surface-dependent target. The ABS flag includes preventive pressure limiting. The lumped thermal model starts at 20 °C and sends 86% of service brake work into each rotor.

Hold Space while steering into a bend. The controller measures tangent change over 4–18 m ahead. It compares speed squared times curvature to the remaining lateral acceleration budget. When feasible it trims rear pressure and engine torque and adjusts steering from sideslip error and yaw error. Correction is limited to 24% of available lock and fades with driver input. The car can leave the road or spin if speed or handbrake duration is excessive.

Run node tests/braking.cjs and node tests/drift.cjs to write CSV measurements to stdout. Both accept an optional game HTML path. The stop threshold is 0.035 m/s. Peak deceleration and slip exclude the last 3 m/s. The separate brake-turn test uses 0.7 seconds of half steering with both pedals pressed. The drift test applies the same timed steering, handbrake, countersteer and braking inputs on three real spline sections with no obstacles. Offset is measured from the centerline, so large excursions represent failed corners.

### Driver asset

The embedded hand mesh is the generic left hand from @webxr-input-profiles/assets 1.0, mirrored for the right hand and adapted to the rim and shift lever. Copyright (c) 2019 Amazon, MIT license. Full terms accompany the embedded GLB in flat-race/index.html. The seated body and arm rig are procedural. The driver's own head is hidden in first person.

### Countryside release

Play and reset leave the engine OFF. Q begins a 0.98 s starter sequence with a 1420 rpm flare, settling to 820 rpm idle. Switching off takes 0.73 s. The crankshaft is disconnected immediately, so wheel momentum, steering, brake pressure and road sounds remain independent of ignition. The starter and V8 are synthesized in Web Audio.

Dry and wet road choices share the 1.95 km spline. Three original CC0 chalet GLBs are embedded in the HTML. The eight lots have articulated roof courses, garden fences and warm evening windows. Field albedo and normal maps are [Grass Path 2 by Poly Haven](https://polyhaven.com/a/grass_path_2), [CC0](https://polyhaven.com/license). The hills use the shared procedural terrain field. The scenery is stylized. Reflections, light shafts and vegetation depend on the quality preset.

To drift, approach a suitable curve at a manageable speed, turn into it and briefly apply Space. Release Space, hold throttle and ease the steering toward neutral. The assist estimates usable curvature from the road tangent and tire force budget. During slides it applies limited-slip differential torque and requests a front slip angle using measured rear lateral force, yaw error and sideslip. Steering overrides assistance. Lifting or braking ends powered assistance. Skid marks, smoke and squeal respond to dissipated tire power.

Run node tests/sustain.cjs for 54 spline-entry runs with throttle held through 2.46 seconds. It reports dry (0) and wet (1) entries and checks for countersteer and road position in two repeatable cases. The test isolates the road from obstacles. Steering, surface transitions and throttle still matter. It is possible to lose control. Run node tests/browser.cjs for the browser regression suite.
