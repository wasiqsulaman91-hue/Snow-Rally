# Snow Rally vehicle credits

Charger build uses the existing [ASH/71 asset](https://willitblender.dev/assets/27bc5554-51bf-451f-8a21-db3730c6d535) under CC0 and custom blower. See the project README for original credits.

## GLB derivatives

All seven derivatives are distributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes include scaling, baking transforms, simplifying meshes, material replacement, separating wheel assemblies, compression and removing the Huracán roof box. No endorsement is implied.

# hyper.glb — licence and credit

- **Title:** Free Bugatti Chiron
- **Author:** ALIEEEN (Sketchfab user ALIEEEN, https://sketchfab.com/ALIEEEN)
- **Source:** https://sketchfab.com/3d-models/free-bugatti-chiron-374890e62c5a44e9a739ca638b6e0a18
- **Licence:** CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/

`hyper.glb` is a derivative of that model, made with `tools/prepare-hyper.mjs`.  Source derivative from [Rhyflitzer](https://github.com/freaxnx01/game-rhyflitzer/blob/HEAD/assets/hyper.glb). Its author already removed badges and textures, rebuilt normals, scaled and simplified the body and split wheels.

- [2019 Chevrolet Corvette C8 Stingray](https://sketchfab.com/3d-models/2019-chevrolet-corvette-c8-stingray-790c40ccff6843eab0b7b4bd18421ff8) by Hari (https://sketchfab.com/Hari31) — CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)

- [Mclaren P1 | www.vecarz.com](https://sketchfab.com/3d-models/mclaren-p1-wwwvecarzcom-adae2edc721e4ce7b31c1d06a581e30a) by vecarz (https://sketchfab.com/heynic) — CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)

- [2014 - Porsche 918 Spyder (Rigged) | Mid-Poly](https://sketchfab.com/3d-models/2014-porsche-918-spyder-rigged-mid-poly-1d34d42ce58c48f49146346ff67e492d) by UniBlend (https://sketchfab.com/UniBlend) — CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)

- [Lamborghini Huracan - Jon Olsson edition!](https://sketchfab.com/3d-models/lamborghini-huracan-jon-olsson-edition-ba290994a7f64ef2abf9e1e72c557ed0) by engwind (https://sketchfab.com/engwind) — CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)

- [Mercedes Amg Project One](https://sketchfab.com/3d-models/mercedes-amg-project-one-15690215e244466f9c4ae0f3acc20020) by srush651 (https://sketchfab.com/srush651) — CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)

- [Hennessy Venom F5](https://sketchfab.com/3d-models/hennessy-venom-f5-22d6e6f9551146e0928e14275f8b9354) by Casacade Models (https://sketchfab.com/CasacadeOperations) — CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)

## Scope

The old garage generated the non-Charger exteriors from one shared design. Each available entry now loads its own mesh and four wheel groups. AI cars use the same profile set. Unavailable entries retain their IDs but are disabled to avoid passing off substitute shapes. The missing builds are Jesko Attack, SF90, 765LT, Revuelto, Huayra BC, Nevera and two open-top references. The latter two could not be conclusively identified. The Charger is a customized muscle-car interpretation. The 918 has its roof installed. Project ONE is the concept model. The Huracán uses the Olsson custom body. Variant names come from the asset creators.

The glass, leather, lights, trim, carbon, brake parts and clearcoat materials are game approximations. The cabin uses a shared structure and driver rig with adapted wheel geometry, vents, fascia, instrument treatment, mirror origin and seat placement. It is not a factory interior scan. Some source detail and textures were lost during mesh optimization. Skin uses an approximate warm scattering term, and player-only reprojection uses a capped shutter. Opponents are excluded. The grade uses a cool toe, warm highlights, saturation rolloff and lifted blacks.

## Simulation tune

All numerical specifications below are simulation estimates. No OEM telemetry, homologation data or dynamometer curves were verified. Each row drives the controller. Front/rear values are in axle order. Grip is the dry tuning input before surface, combined slip and assistance. Aero coefficients use the listed reference area. Brake torque is per wheel.

| Car | L/W/H m | Tracks m | CG m | Front load % | Yaw kg m² | Grip | Cd/Cl | Area m² | Brake Nm | Steer ° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Dodge Charger • Supercharged | 5.05/2.02/1.5 | 1.67/1.67 | 0.54 | 50 | 3580 | 1.5/1.5 | 0.36/0.018 | 2.18 | 6581/3428 | 44 |
| Bugatti Chiron | 4.54/2.04/1.21 | 1.62/1.61 | 0.45 | 44 | 3550 | 1.39/1.43 | 0.36/0.26 | 2.07 | 6500/4160 | 36 |
| Porsche 918 Spyder | 4.65/1.94/1.18 | 1.66/1.59 | 0.42 | 43 | 2510 | 1.48/1.52 | 0.34/0.46 | 1.94 | 5800/3540 | 38 |
| Mercedes-AMG Project ONE | 4.78/2.06/1.2 | 1.74/1.68 | 0.39 | 45 | 2600 | 1.54/1.58 | 0.39/0.95 | 1.99 | 6190/3810 | 33 |
| Hennessey Venom F5 | 4.72/1.99/1.15 | 1.67/1.64 | 0.4 | 42 | 2150 | 1.37/1.43 | 0.33/0.35 | 1.92 | 5400/3260 | 37 |
| McLaren P1 | 4.58/1.95/1.19 | 1.66/1.6 | 0.41 | 43 | 2120 | 1.46/1.5 | 0.34/0.73 | 1.95 | 5520/3400 | 39 |
| Huracán • Jon Olsson edition | 4.54/1.99/1.2 | 1.64/1.62 | 0.43 | 43 | 2160 | 1.42/1.47 | 0.36/0.37 | 2.01 | 5300/3190 | 39 |
| Chevrolet Corvette C8 Stingray | 4.64/1.91/1.19 | 1.63/1.63 | 0.46 | 41 | 2480 | 1.32/1.38 | 0.34/0.32 | 2.04 | 5070/2980 | 40 |

## Audio

Procedural stereo synthesis uses firing events over two revolutions, different bank patterns, pulse timing and pipe modes. Six RPM bands crossfade with load. Startup, lift and induction are synthesized. Firing patterns are designed approximations. No engine recordings were included.

| Car | Cylinders | Hybrid | Idle/redline | Bank pulses | Exhaust/intake Hz | Shift s |
| --- | --- | --- | --- | --- | --- | --- |
| Dodge Charger • Supercharged | 8 | no | 820/7500 | LRLLRLRR | 79/201 | 0.16 |
| Bugatti Chiron | 16 | no | 750/6800 | ABDCBACDABDCBACD | 65/169 | 0.094 |
| Porsche 918 Spyder | 8 | yes | 1100/9150 | LRLRRLRL | 147/397 | 0.068 |
| Mercedes-AMG Project ONE | 6 | yes | 1250/11000 | LRLRLR | 202/618 | 0.055 |
| Hennessey Venom F5 | 8 | no | 930/8500 | RLLRLRRL | 84/276 | 0.123 |
| McLaren P1 | 8 | yes | 1010/8500 | LRLRLRLR | 131/351 | 0.077 |
| Huracán • Jon Olsson edition | 10 | no | 960/8500 | LRLRLRLRLR | 161/466 | 0.085 |
| Chevrolet Corvette C8 Stingray | 8 | no | 680/6600 | RLRRLRLL | 96/239 | 0.109 |

## Historical comparison before the braking revision

See [handling validation](HANDLING.md) for updated results and player-only motion blur.

### Comparison protocol

Run node tests/vehicles.cjs from the repository. The dry, flat simulation runs at 120 Hz with full throttle for 90 s. Peak speed is the maximum observed during that run. Braking starts at 100 km/h. The 150 km/h steering test normalizes speed in the harness only and measures the last second of a four-second full-lock turn. The separate 90 km/h drift test uses a fixed handbrake and countersteer sequence. These are controlled game measurements. The high lateral acceleration and short stopping distances reflect aggressive tire tuning.

| id | name | mass_kg | wheelbase_m | kW | Nm | drive | 0_100_s | 100_200_s | top_kmh | 100_30_s | stop_m | radius150_m | lat_g | down_N | yaw_deg_s | front_slip_deg | rear_slip_deg | peak_drift_deg |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | Dodge Charger • Supercharged | 1840 | 2.88 | 525 | 890 | RWD | 4.867 | 6.233 | 268.744 | 1.425 | 28.085 | 127.665 | 1.385 | 41.538 | 18.749 | -4.821 | -4.461 | 12.364 |
| 1 | Bugatti Chiron | 1995 | 2.71 | 1103 | 1600 | AWD | 2.45 | 3.567 | 410.105 | 1.5 | 29.572 | 135.327 | 1.307 | 571.032 | 17.644 | -3.938 | -3.207 | 12.006 |
| 6 | Porsche 918 Spyder | 1674 | 2.73 | 652 | 1000 | AWD | 2.267 | 3.975 | 338.771 | 1.408 | 27.836 | 124.091 | 1.425 | 945.682 | 19.256 | -4.519 | -3.906 | 11.997 |
| 8 | Mercedes-AMG Project ONE | 1695 | 2.72 | 782 | 850 | AWD | 2.217 | 3.508 | 345.605 | 1.342 | 26.438 | 110.38 | 1.602 | 2002.368 | 21.683 | -4.506 | -4.236 | 13.073 |
| 10 | Hennessey Venom F5 | 1400 | 2.8 | 1355 | 1617 | RWD | 2.983 | 3.15 | 463.066 | 1.533 | 30.188 | 137.17 | 1.289 | 712.878 | 17.401 | -4.341 | -3.291 | 15.845 |
| 11 | McLaren P1 | 1490 | 2.67 | 674 | 900 | RWD | 2.758 | 4.125 | 343.304 | 1.425 | 28.129 | 121.662 | 1.454 | 1508.767 | 19.63 | -4.508 | -3.808 | 14.325 |
| 12 | Huracán • Jon Olsson edition | 1495 | 2.62 | 470 | 600 | AWD | 2.892 | 5.442 | 317.595 | 1.475 | 29.082 | 129.31 | 1.368 | 788.041 | 18.493 | -4.413 | -3.902 | 15.913 |
| 13 | Chevrolet Corvette C8 Stingray | 1600 | 2.72 | 369 | 637 | RWD | 3.417 | 7.658 | 294.116 | 1.583 | 31.241 | 143.892 | 1.229 | 692.43 | 16.589 | -4.255 | -3.31 | 17.61 |

The optional node tests/engine.cjs requires playwright-core and Edge. It renders each three-second garage preview offline, checks for nonzero output in five windows and compares RMS and positive zero crossings. This does not evaluate the realism of the sound by ear.
