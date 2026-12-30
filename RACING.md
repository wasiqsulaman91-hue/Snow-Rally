# Alpine Circuit racing upgrade

## Start

Open flat-race/index.html with network access for Three.js and the HDR panorama. Choose a vehicle in Garage, set the paint and finish, then switch to Free driving or Racing. Press Q once in the car. Racing starts its three-second countdown after ignition. Use C for the cockpit, R to recover, F3 for telemetry and Escape to pause. Shift adds boost under throttle. Press Space to initiate a slide and release it to countersteer.

## Brakes and handling

The current game uses a 120 Hz planar four-contact solver with wheel angular dynamics. The old service limit in physics capped longitudinal μ at 1.2 before applying an additional reserve, even on 1.5-grip Sport tires. Front and rear hydraulic demand and a 40 ms pressure lag further limited stopping performance. The old dry 100–30 time already met the upper end of the brief.

The new front and rear discs have separate effective radii, pad area, temperature, and per-contact pressure regulation. The Charger uses 420/390 mm discs, an 11 MPa pressure target and about 6.58/3.43 kNm nominal torque per wheel at ambient temperature. Pressure rises with an 18.5 ms time constant and releases with a 41.7 ms time constant. Throttle cancels residual service pressure. ABS estimates the slip at the force limit from the longitudinal stiffness, clamps the target to 10–16%, and modulates each wheel. Load transfer changes available bias. Braking during a turn leaves lateral force available. Brake pressure falls as simulated temperatures exceed 790°C. Visual rotors follow the hubs and spin separately from fixed calipers. Thermal and hydraulic values are simulation estimates.

| Dry Sport, Charger | Old full stop | New full stop | Old to 30 | New to 30 |
|---|---:|---:|---:|---:|
|100 km/h|36.98 m / 2.65 s|28.20 m / 2.03 s|1.86 s|1.43 s|
|150 km/h|81.97 m / 3.94 s|63.09 m / 3.03 s|3.15 s|2.43 s|
|200 km/h|143.18 m / 5.19 s|111.06 m / 4.02 s|4.40 s|3.42 s|
|250 km/h|219.12 m / 6.41 s|171.15 m / 4.98 s|5.62 s|4.38 s|

Flat test pad. Timing ends below 0.035 m/s. Wet asphalt and dry grass at 100 km/h took 51.03 m and 67.71 m respectively. The braking regression now checks a physical peak bound calculated from grip, drag and downforce, replacing the old fixed 1.25g assertion. It also checks time to 30, distance and slip.

The previous high-speed steering already used most available dry grip. The remaining constraints were tire saturation, front-to-rear force balance, aerodynamic loading and entry slew. The rack rate at speed increased from 1.15 to 1.30 rad/s. Vehicle-specific mass, yaw inertia, cornering stiffness, drag, downforce and axle loads enter the existing force and moment equations. The same flat-pad constant-speed test gave Charger radii of 127.11 m at 150 km/h and 358.82 m at 250, previously 127.43 m and 361.31 m. This is a small change. A 22 m radius still requires slowing down substantially.

Space reduces rear rolling speed. The controller uses signed sideslip, yaw and upcoming curvature to estimate slide feasibility, bleeds handbrake pressure earlier on fast entries, and limits excess wheelspin under power. Countersteer acts at the front contact patches. The rapid-entry correction fades on player input. The drift tests deliberately hold a prescribed input, including beyond grip. At 100 km/h from course metre 510, the Charger peaked near 24 degrees and sustained a power slide for 0.82 s. The EV peaked near 22 degrees for 1.8 s but left the road. The Jesko profile at 120 km/h held 1.8 seconds within about 2.4 m of centre. Reliable on-road slides at 150–200 km/h remain unresolved. Overshoots and spins are possible.

## Race control and validation

Six computer drivers share the player solver at 120 Hz. They plan at 20 Hz using a speed-dependent preview, curvature-based approach speeds and a braking distance envelope. Easy, Medium and Hard set nominal pace to 0.74, 0.90 and 0.99. Individual factors, preferred lanes, traffic gaps and passing choices vary by driver. There is no player-relative speed boost. Collision response uses oriented rectangles and normal impulses. Stuck AI can recover behind their last validated position. Eight ordered gates per lap use locally projected track distance. Progress pauses after a shortcut. R resets behind valid progress.

The headless test puts a seventh computer driver in the player slot. All seven finished three dry laps in 191.89–206.04 s and one wet lap in 91.13–100.05 s at Medium. It measured ten and three running-order changes. The harness includes real spline geometry and tire physics and excludes scenery contacts and puddles. It also tests ignition gating, checkpoint skipping, acceleration, boost, brake override and steering for all 16 profiles. The player-facing Edge run separately checked paint persistence in localStorage, ignition, racing, cockpit, restart and a free drive. A short 16-frame sample with seven cars at 1150×730 on Medium measured 50.8 FPS. Sustained 60 FPS, long-session performance, every graphics combination, multiplayer-grade collision accuracy, and every interior view have not been verified.

## Vehicles and provenance

The fleet table in flat-race/index.html is the configuration source. Values include simulation estimates for power, mass, geometry, gear spacing, driveline torque distribution, aero, tire response and top-speed targets. No road-car prediction or verified manufacturer fidelity is implied. The 16 entries include the original muscle car, the ten labeled references, P1, Huracán and Corvette C8 studies, an orange open Jesko interpretation and an unidentified silver roadster study. The exact trims in the unlabeled images remain uncertain. The garage saves color and finish per entry. Loaded source assets and their licenses are listed in README.md. No new dependencies or external vehicle assets were added.

The 15 new appearances are temporary original mesh studies built from curved sections with shared wheels and trim. They lack exact licensed bodywork, individual production interiors and active aero mechanisms. Their digital dashboard, hand rig and mirrors share a cockpit foundation. Powertrain audio uses synthesized layers and cylinder-dependent pitch. The EV uses a single reduction, electric whine and READY mode. The hybrid power curve and fixed AWD torque split are approximations. Vehicle-specific recordings, battery management, fully modeled differentials and DCT mechanics are absent. The garage uses the outdoor scene. Drivers can still clip scenery after severe impacts.

## Reproducing checks

Run npm ci from the repository and use node tests/physics.cjs and node tests/tour.cjs. For the additional test files run node tests/braking.cjs flat-race/index.html, substituting hairpins, sustain, drift or cornering for braking. No runtime build is required.
