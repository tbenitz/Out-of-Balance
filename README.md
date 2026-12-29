# Out of Balance — Moving Tower

Drive a tiny flatbed, stack furniture and machinery, and get the load across the line. Every piece can shift, tip or slide off.

![Out of Balance title art](./cover.webp)

## First delivery

Press **Start run**. The first packing box is already within reach. Press **E** to pick it up and wait for the crane to set it down. Drive with **WASD**. Lift off the gas before sharp bends and hold **Shift** to level the bed through a turn. Watch the height of the next overhead bar. Pass around the open side if your load is too tall.

The top-left challenge is optional in Maximum Tower. Cross the finish with at least one piece to complete the delivery. Five pieces earn the bonus on the starting seed.

Select the route above Start run to change the mode, course seed, weather, pickup assistance or opponents. Save up to 20 setups. Use **Free-Play Sandbox** to try all twelve trucks and select any of the 300 objects. Set up your vehicle in the Garage. Two light vehicles are available from the beginning in regular modes. Additional vehicles open every 560 XP. Equipment, decks and locations are available immediately.

## Controls

| Input | Action |
| --- | --- |
| W / S | Accelerate, brake and reverse |
| A / D | Steer |
| Space | Handbrake |
| E | Pick up or release a piece |
| Mouse | At low speed, point at and click nearby cargo to operate the boom directly |
| B | Place a nearby piece manually or move the last item when no pickup is nearby |
| Click a loaded piece | Reposition that item |
| Mouse or arrows during placement | Move the preview |
| R / T / scroll | Rotate, tip or adjust drop height |
| Shift | Active stabilizer, limited by hydraulic charge |
| Z | Attach or release the top strap |
| F | Recover nearby fallen cargo |
| G with A / D | Adjust a tilt, split or turntable deck |
| Hold G | Widen an extendable deck |
| Q | Activate a collected gold bolt |
| C / P | Change camera or toggle the top camera |
| Drag / scroll | Orbit or zoom. In free camera, fly with WASD, Space and Shift |
| X | Choose a piece in Sandbox or Precision Stacker |
| V | Right and recenter the truck |
| Escape | Pause, cancel placement or close a panel |

Key bindings, gamepad information, physics controls and graphics presets are in Settings. In Precision Stacker, hold each target height for three seconds with a stable load. In Arena, try to hold the tallest tower after 90 seconds. Use Pause to bank Endless Highway and Sandbox runs. Sandbox does not award XP.

## Replays and local saves

Pause for the last 30 seconds of play, camera switching, split comparison, frame stepping and slow motion. Split view uses the first frame of the replay as a reference. The PNG button saves the 3D scene. Where supported, WebM records the canvas until Stop or Exit. Replays capture the player and nearby fallen cargo. Rival trajectories and the complete scenery state are omitted.

The game uses IndexedDB for settings, setups, progression, discoveries, records and run history. The most recent completed replay uses OPFS with IndexedDB fallback. Saves are local to this browser and site. Clearing site data will remove them.

## Browser build

Serve the main branch from the repository root with GitHub Pages. All imports, fonts, meshes, lighting and sound use local files or runtime generation. The entry point is index.html. No build, API key, game server or installation is needed. Browser modules require HTTP or HTTPS.

The renderer uses Three.js with WebGL 2, HDR environment lighting, tone mapping and instanced scenery. Medium uses adaptive resolution and sun shadows. For slower devices start on Low with one or two rivals. Extreme cargo counts, high shadow settings and the second camera can be expensive.

Rapier integrates individual cargo bodies at 90 Hz. A separate force-based vehicle model feeds the bed position and orientation into the physics world. The vehicle receives load mass and center-of-mass feedback. Ground contact, vehicle collisions, water movement, damage and some equipment are simplified. Fifty-eight cargo models use compound box colliders. Others use fitted boxes, balls or cylinders. Materials and silhouettes are generated procedurally. The title illustration is concept art.

## Files and credits

- **main.js**, **rules.js**, **style.css** and **index.html** contain the interface, scoring setup, controls, replay and persistence.
- **physics.js** simulates the vehicle and cargo, opponents, hazards and power-ups.
- **vehicles.js**, **cargo.js**, **world.js** and **view.js** build and render the game. **audio.js** synthesizes sound with Web Audio.
- **boost.pipe** was modeled with [Bob](https://github.com/Bndrwe/bob) and exported as **boost.glb**. The browser uses the prebuilt model.
- The HDR skies are [Kloofendal 48d Partly Cloudy](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) and [Qwantani Dusk 2](https://polyhaven.com/a/qwantani_dusk_2_puresky) from Poly Haven, CC0.
- **vendor** contains Three.js r180 and its loaders under MIT, Rapier 3D 0.19.3 under Apache 2.0, and Barlow, Barlow Condensed and Archivo Black under the SIL Open Font License. License texts are included.
