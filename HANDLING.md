# Snow Rally handling and rendering test

The baseline is commit 3940ee4. Tests use flat dry asphalt at 120 Hz. Run node tests/benchmark.cjs with an optional HTML filename. Each build produces 256 rows spanning eight cars, both handling modes, straight stops, fixed-speed cornering and four mixed-input tests. No vehicle's base specifications were changed. See VEHICLES.md for per-model tuning and asset provenance.

## Charger in Sport mode

| Start km/h | To 30 s | To stop s | Stop m | Mean peak wheel use |
| --- | --- | --- | --- | --- |
| 100 | 1.425 → 1.325 | 2.033 → 1.892 | 28.085 → 26.163 | 0.927 → 0.996 |
| 150 | 2.425 → 2.258 | 3.033 → 2.825 | 62.918 → 58.508 | 0.924 → 0.996 |
| 200 | 3.417 → 3.175 | 4.017 → 3.742 | 110.827 → 103.066 | 0.920 → 0.996 |
| 250 | 4.375 → 4.067 | 4.983 → 4.633 | 170.857 → 159.136 | 0.917 → 0.997 |

| Speed km/h | Radius m | Lateral g | Yaw °/s | Rack 63% ms |
| --- | --- | --- | --- | --- |
| 30 | 5.787 → 5.787 | 1.213 → 1.213 | 82.257 → 82.258 | 66.667 → 50.000 |
| 60 | 20.519 → 20.042 | 1.378 → 1.411 | 46.505 → 47.346 | 58.333 → 50.000 |
| 100 | 56.752 → 55.882 | 1.385 → 1.406 | 27.981 → 28.366 | 58.333 → 58.333 |
| 120 | 81.680 → 80.660 | 1.385 → 1.403 | 23.260 → 23.016 | 58.333 → 58.333 |
| 150 | 127.665 → 126.172 | 1.385 → 1.402 | 18.749 → 18.049 | 58.333 → 58.333 |
| 180 | 184.598 → 182.643 | 1.380 → 1.394 | 15.913 → 15.140 | 58.333 → 58.333 |
| 200 | 228.669 → 226.705 | 1.375 → 1.387 | 14.578 → 14.323 | 58.333 → 58.333 |
| 250 | 361.136 → 359.138 | 1.360 → 1.368 | 11.460 → 13.457 | 50.000 → 50.000 |

Distances sum end-of-tick speed until below 0.035 m/s. The corner test normalizes speed in the test harness and uses the final second of four seconds at full steering. Radius uses measured travel direction, so transient body yaw can differ. Response is the first tick exceeding 63% of the changing rack target. Utilization averages the most loaded fraction of any tire’s force budget. Mixed tests start at 150 km/h and last one second. Their radius is an effective radius from mean speed and lateral acceleration while speed varies. The handbrake is held for 0.3 seconds. Boost is requested with throttle. Only stop rows measure stopping distance.

## Diagnosis and implementation

- flat-race/index.html, transmission and physics. The drivetrain already cut positive torque during service braking. The calipers had torque available. The old ABS estimate withheld 4–6% of grip even straight ahead and up to 75% of the rear budget with steering. It ignored wheel inertia in its feedforward torque. Service torque now uses available contact force times rolling radius plus the rotational deceleration demand. Pad area, heat fade, disc radius, pressure and individual wheel loads still bound delivery. Per-wheel feedback follows the longitudinal slip knee. The final combined force stays inside the friction circle. Service braking prevents wheel reversal and excludes intentional handbrake lock from ABS feedback.
- physics also deducted weight transfer from the whole vehicle’s cornering budget before applying it at each wheel. The new curvature demand reserves lateral grip using a combined acceleration budget and uses the front axle's actual offset. Initial rack travel is still bounded for short taps. Normal rolling turns were already near saturation. Yaw is integrated from tire moments. Some yaw rates fell even when trajectory radius improved.
- tests/braking.cjs now checks minimum braking time against measured friction and aero capacity instead of an obsolete 1.4 s fixed minimum. Existing peak g, slip, distance and steering checks remain.
- playerExposure and identityPass replace the global motion effect. Layer 19 renders a depth-tested body and wheel mask. The shader reprojects camera and body motion and uses hub transforms plus simulated angular velocity. Exposure is capped at 1/48 s. A small radial component is artistic. Lamps, cockpit and instruments are excluded. Motion settings control only this pass.
- motorBuffer and createSound use procedural audio, with estimated displacement, collector delay, combustion variation, bank pulses, six player bands, induction, gearbox, overrun, boost and cabin filtering. Each nearby AI uses three bands with distance attenuation, listener-relative panning and a bounded radial Doppler ratio. Voices retire beyond 112 m. No recordings were added.

## Validation and limits

Seven simulation scripts passed, including a dry three-lap and wet one-lap race with six AI cars. Average relative changes across all eight builds in Sport were 7.4% shorter dry stops and 3.4% smaller constant-speed radii at 100–250 km/h. At 150 km/h the mean effective radius fell 12.0% under braking, 6.2% on throttle and 6.6% with boost requested. The Road setting averaged 7.6% shorter stops and 3.2% smaller high-speed radii. Some individual Road tests changed little or widened by up to 0.2%.

Headless Edge, medium quality, 1000 × 620 viewport. The race test registered ArrowDown plus each direction and S with A and D, with brake held, rack response in both directions and no page errors. A High setting sample above 140 km/h changed 10,636 of 11,434 marked pixels with zero changes outside the mask at that pass. In a lower-speed straight chase sample no pixels changed. Wheel tags appeared as tires became visible while steering. The cockpit and Off setting reported zero exposure. These checks do not cover every camera, wheel lock or possible occlusion. Sampled race frames ranged from 15 to 60 FPS during automated testing with readback. This is not a sustained frame-rate benchmark.

The offline Edge test rendered distinct nonzero previews for eight cars across five windows. Race telemetry showed up to six opponent voices, pitch changes and distance-based retirement. No listening panel or recorded-engine comparison was performed. Authenticity, click-free transitions, Doppler accuracy and perceived spatial placement remain unverified. The unloaded vehicle entries remain disabled.
