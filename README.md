# Rescue Flight

**v0.1.0-preview.1** · Build of 20 December 2026

Open index.html to fly. Keep the audio and offshore folders alongside it for offline play. Choose **About & credits** on the launch screen to see the build and contributors.

## Rescue Flight — Offshore

The [Campos Basin reference guide](docs/plataformas.html) compares four real platforms and exports their published dimensions with source links. It opens offline in Portuguese.

Open offshore/index.html directly or choose Offshore from the main menu. This separate fictional rescue mission in the Campos Basin is an arcade game. It uses the same Rig 02 artwork and procedural sound engine as Rescue Flight.

Fly right and descend onto the H. Use Space or the on-screen action button to disembark, enter the module, put on dive gear and descend through the hatch. Follow the orange arrow down to the SOS at 60 m as the camera tracks your descent, attach the rescue line and return to the green ladder. You have 90 seconds of air. Running out returns you to the module for another attempt. Move with arrows, WASD or touch controls. Press P to pause and Space or P to resume.

The platform opens on P2. Walk right for the dive room or left to return to the helideck. Use Up or Down at the central stairs to change decks. P3 has the sonar station and infirmary. P1 has the crew quarters and mess. A green dot on the map tracks your position. Use Space or the action button at each station. Exploration is optional, and the air timer starts only when you enter the water.

### Rig 02 in 3D

Choose **Rig 02 3D** in the Offshore menu or open `offshore/3d/index.html` in a WebGL browser. Run `node offshore/3d/portable.cjs` from the repository root to write `Rig-02-3D.html` alongside the repository. Add `--tour` to generate `Passeio-Rig-02.html`, which starts playback immediately. The separate portable 2D file remains self-contained. The viewer bundles Three.js 0.160.1 under its [MIT license](offshore/3d/vendor/LICENSE).

Use `node offshore/3d/portable.cjs --cover` for the self-contained presentation `Plataforma.html`. Use the language menu or append `?lang=en` to share the English interface. The five menu buttons return at 8:40 without stopping the night scene. The sunset cover opens on the live sea. The camera pulls back over the platform into an orbit. You can click **Iniciar passeio** during loading. Press **?** to toggle frame rate, draw calls, triangle and texture counts, shader programs and a ten-second peak hold for slow frames. Counts include offscreen passes. All simulations run locally. Readings, plant relationships, maintenance decisions and simplified parts are fictional teaching examples. There is no connection to industrial equipment or a remote AI service.

- Right-click the 3D scene to open the shortcut menu. **Explorar** starts on the helipad, including when opened from Digital Twin. Walk with WASD, arrow keys or the on-screen arrows. Drag to look around. The area selector jumps between two walkable routes. Walk up from the deck to the pumps or cross from the helipad to the control room and open the watertight door. Try rain at night on the helipad.
- **Digital Twin** starts a guided introduction to sensor monitoring, the pump and crane, the simulated assistant and training. Use the chapter bar to pause or jump between stages. **Acompanhar com IA** compares simulated measurements with reference ranges for the selected time. Interact with the scene to take over, or use the replay button on the map. Reduced motion starts in manual mode. Select any of eight assets using its marker or list item. Compare vibration and flow over 60 seconds or 24 hours, and use the question marks for simulated reference ranges. On P-202, drag the history slider back four hours to compare the readings before the simulated anomaly. Ask the scripted assistant “Há falhas?”, “Se a bomba parar?” or “Mostrar por dentro”. Use **Vista explodida** to separate the seven components, click a part to identify it and drag or zoom to inspect it.
- **IA** opens six illustrated applications. Select a card to start its interactive example immediately. The collapsible panel above the demo explains the proposed data sources, analysis and output. The examples use simulated readings, preset questions and scripted responses. Switch applications with the six buttons at the top or use **← IA** to return to the gallery. The Digital Twin Assistant locates an alert on the 3D model. The predictive maintenance example highlights a bearing for inspection without estimating a failure date.
- **Treinamento** opens an illustrated menu for P-202 maintenance. Choose the full exercise for an assessment or practice any of the seven steps independently without a score. The 3D model is interactive and the questions and feedback are scripted. Check the measurements, review simulated clearance records, inspect the bearing, simulate replacement and review the result. The summary counts first attempts and lists topics to revisit. Restart clears the score.

**Passeio automático** runs a ten-minute tour including the stationary night panorama. Append `#passeio` to the viewer URL to start it directly. Press **T** or click **Ver trajeto** to inspect the camera path in 3D. Gold marks the above-water path, cyan the dive and the dot follows playback. Drag to orbit, scroll to zoom and press T again to return at the current time. Drag to look around while the tour runs. Release to return smoothly to the guided view. The controls fade during playback and reappear on pointer or keyboard input. Follow the helicopter to touchdown, pass the control crew and turn left through the opening watertight door. Orbit the antenna mast, cross the cargo deck and pump gallery, watch crude sampling and look into the lifeboat. Dive past the fish and inspection ROV, follow the crane lift, hose reel and tanker, then circle the flare at dusk before the night view. The tanker Mar Azul is fictional. Its bow sits 90 m from the deck edge, with a floating hose inspired by P-70 footage. The transfer is a creative adaptation for this P-51-inspired scene. Choose **Boia** to inspect the lifebuoy and umbilical connections. Select a chapter or scrub to pause, press Space to resume, F to toggle fullscreen and Escape to exit. Choose **Monitor** to switch between simulated attitude, ballast, onshore monitoring, environmental, safety and decommissioning screens. The external feeds use two virtual cameras. The interiors, ship positions and readings are illustrative. The [reference catalog](docs/plataformas.html) records the visual sources and includes them in its JSON export.

Use Casco to inspect the hull, Plataforma to see the complete structure, and Mar for the ocean view. Drag to orbit, scroll or pinch to zoom. Select a view again to reset it. Each vehicle starts a short independent exercise.

- **Helicóptero** — approach the helideck and confirm landing above the H.
- **Drone** — visit the antenna, crane and lifeboat markers in order and return to the helideck.
- **ROV** — descend to the missing vehicle, couple to it and bring it back to the recovery point.

Use arrows or WASD to travel along fixed world axes, Q to descend, E to climb, Space to confirm, and P to pause. Touch controls provide the same movement and action buttons. The guidance numbers show the remaining displacement in metres along each axis. Selecting another view resets the current exercise.

Geometry uses metres and mean water level at Y = 0. The 85 m ring, 27.5 m draft and 1,225 m seabed depth draw on the P-51 reference guide. Hull sections, module placement, flare, helideck elevation and line routes are artistic estimates. The exercises simplify vehicle handling and collision checks. They are silent and independent of the original 2D missions.

The four process pumps share a casing profile inspired by the Sulzer OHH horizontal OH2 family. Their dimensions and internals are illustrative. The equipment sheet links to the manufacturer's catalog.

```text
https://www.sulzer.com/en/shared/products/ohh-overhung-single-stage-pumps
```

Run `node offshore/3d/intro.test.cjs` to sample the opening camera path and `node offshore/3d/cover.test.cjs` to check early playback, exit and replay.

Run `node offshore/3d/preview.cjs water hull rig heli drone rov` for WebGL screenshots and `node offshore/3d/missions.test.cjs` for the portable mission checks. Both scripts use the shared Playwright installation.

### Other Offshore missions

- **Night Shift** starts on P2. Inspect both ends of each deck with Space or Action. The map checks off each location once. After six checks, go to Control on P3 to launch the night drone.
- **Drone** starts the daylight inspection directly. Fly to the antenna, crane and lifeboat in any order. Release the arrows to stabilize, photograph each with Space, then return to the H and land. The flight report shows the three photos.
- **Guindaste + ROV** starts on the lifting deck. Raise the robot, move it right and lower it to the sea. Press Space to pilot it. Use the sonar to find the orange ROV near the seabed at 1,225 m, attach the arm and ascend to the hook. Engage the crane, hoist both robots, move left, lower and release. R at the P3 rescue console also starts this separate mission, leaving the current rescue.

These fictional arcade scenarios use compressed travel times. Menu ends the current run.

Run `node offshore/portable.cjs` from the repository root to create a single offline HTML file in the parent directory. To test the mission with Chromium and Playwright, run `node offshore/game.test.cjs`. Set `AIR_TEST=1` to include the timeout and retry.

## Credits

- **DaSpider** created the [original browser game](https://github.com/DaSpider/Choplifter), including the rescue mission, enemies, radar and input controls. Rescue Flight builds on the Revamped edition.
- **rsiqueira** designed the sound effects, music and Sound Lab, refined flight and rescue controls and added damage, repairs, pilot bailout, the coast, dynamic lighting and weather.
- **Piper** provided offline voice synthesis for the radio calls using en_US-lessac-medium.

## How to play

- Press Space or Enter to start. Press again to skip the pilot sequence.
- Fly with the arrows. Tap the opposite direction to reverse or hold it to turn. A cycles the aim through the front position. Hold Space or S to fire.
- Fly east past the fuel depot and lighthouse to explore the coast. The blue radar strip marks open water. Descend to hover above the waves, then climb above the cliff before returning west. The ship sounds its horn on approach. The small rig on the horizon is scenery. Continue east past the ship to Rig 02, climb above the deck and descend gently onto the H. Follow the prompt above the radar for the next rescue action. Repairs and unloading are available only at the fenced base.
- Fly west to open four compounds and rescue eight people from each. Hover low and steady to lower the ladder for one passenger at a time. Land to board a group.
- The first enemy projectile damages the helicopter. A second destroys it. Stay landed at the base for two seconds to repair. Mines and hard crashes still destroy the aircraft. A direct fighter collision sends it spinning down. The pilot parachutes out and the aircraft explodes on impact, costing one helicopter and any passengers aboard.
- Fly right to the fenced base and land past the gate to unload. Shooting either marked fuel tank ends the mission.
- H tests the siren at base. M toggles audio, P pauses and MUSIC enables the optional score. Open Sound Lab to audition the effects separately.

Radio calls are limited to takeoff clearance, a full cabin and incoming fighters. The first storm rolls in about 48 seconds into flight. Thunder follows each lightning strike after a short delay. The browser's reduced motion setting disables lightning flashes.

As night falls, the helicopter searchlight illuminates the rescue area. Look for navigation lights and sweeping beams at the base.

### Local checks

Use Node.js 20 or newer. Browser checks need Playwright and its Chromium build.

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node audio/test.cjs
node audio/browser.cjs
node controls.test.cjs
node terrain.test.cjs
```
