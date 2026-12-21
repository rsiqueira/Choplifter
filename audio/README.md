# Rescue Flight audio

Open index.html here to audition effects or run the 18-second mission. Try headphones for the two flybys. The mission and the game start with music off. MUSIC toggles the original 24-second loop “Horizonte baixo”. M controls the entire mix.

Keep this folder next to the game HTML. Keep radio.js, sons.js and mix.js together. They work from disk without a server.

- radio.js contains three short English dispatches generated offline with Piper (en_US-lessac-medium), band-limited and stored as 10 kHz mono PCM8. No speech service or model is needed to play.
- sons.js generates stereo PCM at 32 kHz, except the original RIFT startup (8 s) and takeoff (4 s) at 24 kHz. Takeoff interrupts startup immediately. Landing fades the takeoff out. Each entry in Sons.clips provides duration in seconds, a loop flag and render() returning two Float32Arrays.
- mix.js caches decoded buffers per mixer. The game calls update with helicopter and jet positions each frame. The standalone flybys use variable propagation delay. Live jets track relative velocity and distance instead.
- Music gain drops from 0.21 to 0.065 during effects. The compressor follows the master gain.

Run node audio/test.cjs for signal checks and node audio/browser.cjs for the Chromium smoke test. The browser tests use Playwright and Chromium. See the project README for setup.

Run node audio/portable.cjs to generate resgate.html, a single offline audition file.

The air raid sound adapts the RIFT Cinema dual-tone siren. The lab has an 8 s cycle and the game uses a 4 s cue. An approaching jet triggers it once when exposed hostages are nearby. Crouching halves the splash radius from 24 to 12 pixels. Boarding takes priority over cover.
