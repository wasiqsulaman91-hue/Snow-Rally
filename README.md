# Snow Rally

Open [flat-race/index.html](flat-race/index.html) in a current WebGL 2 browser with an internet connection. No build step is needed to drive. The first bend goes left. Start steering before the first puddle and lift the throttle on the approach to tighter corners.

| Key | Action |
| --- | --- |
| W or ↑ | Accelerate |
| A / D or ← / → | Steer |
| Space | Rear handbrake and close camera override |
| S or ↓ | Brake, then hold at a stop to reverse |
| R | Reset the vehicle and clear tire marks |
| F3 | Toggle drivetrain, steering, slip, camera and rendering data |

Click the game or press a driving key to start audio. Open **Effects & audio** for mute and master, engine and environment levels. The chase camera moves from about 6.1 m and 65° to 7.8 m and 75° above 100 km/h. Obstructions shorten the boom. Space overrides the wide view. To initiate a slide, briefly pull the handbrake while turning at speed, release it, then countersteer and ease back onto the throttle.

The time selector changes the light over one course. Graphics presets reload the page. Auto adjusts resolution. Low favors frame rate on integrated graphics. Medium uses more detailed trees and higher resolution. High adds ambient occlusion, headlight shadow maps and local screen-space reflections. Ultra also increases terrain sampling, shadow resolution and particle capacity.

## Driving model

The 1,790 kg car has a 2.72 m wheelbase and 1.59 m track. A fixed 120 Hz loop integrates planar momentum and yaw. Wheel torque, brake torque, tire slip, steering geometry, tire load and the available grip determine forces. The front wheels use Ackermann geometry. The rack limit falls continuously from 39° toward 8° with speed. Turn-in and return time constants are 87 ms and 102 ms. The visuals interpolate completed physics poses.

The six-speed automatic drives the rear wheels through a 3.55 final drive. Peak torque is 550 Nm, peak power about 468 hp and redline 7,500 rpm. A soft governor reduces power between 65 and 67 m/s. The tire solver shares grip between braking, acceleration and cornering. Rear lock blends toward sliding friction, then releases progressively. The solver limits wheel slip during acceleration and approximates torque converter behavior.

A swept contact margin with normal and tangential impulses handles trunks and boulders. Body roll and pitch are spring-damper approximations. The simulation does not model rollover, damage, individual tire temperatures or full 3D chassis dynamics. Water depth drives resistance, wet tracks and pooled spray. The lens holds at most twelve refractive drops.

## Rendering and assets

The game uses a single Three.js WebGL 2 composer, floating-point intermediate buffers, adaptive exposure, selective bloom and filmic SDR output. Reflections combine environment lighting, planar mirrors, simplified paint rays and local screen-space samples on higher presets. Browser output is sRGB. It does not require a physical HDR display.

- [Three.js 0.185.0 and matching addons](https://github.com/mrdoob/three.js/tree/r185) are loaded from jsDelivr under the [MIT license](https://github.com/mrdoob/three.js/blob/r185/LICENSE). Copyright © 2010–2026 three.js authors.
- [Belfast Sunset Pure Sky](https://polyhaven.com/a/belfast_sunset_puresky) from Poly Haven is the evening HDR panorama, used under [CC0](https://polyhaven.com/license).
- The car, mountains, trees, snow, normal maps, rocks, stars and aurora are generated in the game. No API key is needed.

The Mustang GT interpretation uses original lofted panels, subdivided surfaces and wheel profiles batched with the existing Three.js BufferGeometryUtils addon. It is an approximation without factory CAD data. Web Audio generates six V8 pulse samples in memory and mixes procedural intake, tire, water, wind and impact sounds. No third-party vehicle model or sound recordings are bundled.

## Regression tests

Run `npm install` and `npm test` in this directory with Node.js. The development dependency pins the same Three.js release as the browser. [The tests](tests/physics.cjs) exercise the solver from the game on a flat test pad with controlled surface inputs. They check stationary steering, full lock, response, turning radius, reverse, a lane change, cornering under power and braking, surface grip, frame pacing, steering release, drift recovery, acceleration, top speed and a high-speed obstacle impact. Browser-only effects need a separate driving test.
