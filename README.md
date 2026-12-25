# Universal Battlegrounds

A dark storybook 3D action adventure that runs in the browser. Developed by Exponent Ventures and Claude.

**Play:** https://0x0dds.github.io/universal-battlegrounds/

Wake up in Covey, choose a weapon, practise in the backyard, lose to the Usher, and fall into Ligaria.

## Controls
Mouse to look, WASD to walk, Q to attack, E for your second attack, 1 2 3 for specials, Space to jump, F to guard, C to dodge, R to gather Mojo, V to look closer, M for the map, Esc for tasks, backpack and settings. Phones get on-screen buttons.

## Run it locally
There is no build step. Serve the folder and open it: `python3 -m http.server`, then http://localhost:8000.

## Where things are
| File | What it does |
|---|---|
| `data.js` | Weapons, classes, powers, enemies, tasks and dialogue. Edit this to tune the game |
| `story.js` | The plot, lessons and boss fights |
| `sim.js`, `ai.js` | Combat and opponents |
| `scenes.js`, `cine.js` | The filmed scenes and flashbacks: lines, cameras, staging |
| `lore.js` | What Axel finds out about the world, and the Ten |
| `nav.js` | Compass, guide lights, markers and the map |
| `scene.js`, `render.js`, `rig.js` | Places, look and characters |
| `sections/` | The named areas: Covey Commons, the backyard, the Shatterlands, Ninefold Market, the Glass Orchard, Lullwater, the Good Hands Home |
| `models/` | Models made in Blender |

Progress is saved in each player's own browser.
