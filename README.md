# Power Level

Play it: https://kaos811.github.io/power-level/

Idle/incremental mobile game: train, buy upgrades, beat the East Block Cup rivals, rebirth into the next arc.
Plain HTML/CSS/JS. No build step, no dependencies, local OFL fonts. Hosted on GitHub Pages from the `main` branch.

## Run it
- Quick: open `index.html` in a browser (works from file://).
- Local server (better for phone-sized testing): `python3 -m http.server 8000` in this folder then open http://localhost:8000
- On an iPhone: serve on your LAN (`python3 -m http.server 8000 --bind 0.0.0.0`) and open http://<computer-ip>:8000 in Safari, then Share > Add to Home Screen for full screen.

## Files
- `core.js` pure game logic (economy, fights, offline, rebirth, save). Also runs in Node.
- `art.js` inline-SVG hero, aura and rivals. `game.js` UI and loop. `style.css` theme.
- Save key: localStorage `powerlevel.save.v1`. Settings (gear icon) has rename and reset.

