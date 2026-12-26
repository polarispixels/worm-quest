# Worm Quest

A garden maze and a treasure room built in JavaScript with Phaser 4 and Vite. Guide the worm to the glowing HOME door in the upper right. There is no snack quota.

## Status

**Version** v0.3.0

**Live** [Play Worm Quest](https://polarispixels.github.io/worm-quest/)

**Last verified** 2026-12-26

Check the version beside WORM QUEST on either level or open Pause.

## Play

- Tap a direction, swipe on the garden, or use the arrow keys or WASD. The worm moves until it reaches a wall or hiding hole. Landscape works best.
- Choose a turn early to take the next opening. The queued button turns gold. At a wall, the worm waits as long as you need. Turn or reverse to move again. Beetles can still catch you there.
- From the starting position, Up takes the first opening to the left. Down heads toward the lower tunnels.
- Apples and golden beans each add one bean. The apple counter tracks apples eaten. Counters reset per attempt. Snacks carry over into the treasure room.
- Follow a path into a dark hole to hide automatically. Wait safely as long as you like, then follow the arrow to emerge.
- Nets and beetles end the attempt. Select Try again or press Enter. Reaching HOME takes you straight into Level 2 with all your snacks.
- Tap or click the chest, or press Enter or Space to open it. Choose Play again or press Enter or Space after the reveal to start a fresh maze.
- Tap pause or press P or Escape to pause and resume. Switch away from the game during a run to auto-pause.

## Run it locally

Tested with Node.js 24.14. From the project folder, run `npm ci` for a clean install, then `npm run dev -- --host 127.0.0.1 --port 5187`. Open http://127.0.0.1:5187 on that computer. If the server is already running, just open the link.

- `npm test` checks gameplay, release metadata and the version in the title bar and Pause.
- `npm run build` creates the static production game in `dist/`.
- `npm run preview` serves that build on the URL printed by Vite.

## Where the docs are

- [Project rules and commands](CLAUDE.md)
- [Release history](CHANGELOG.md) and [deployment and rollback](docs/deployment.md)
- [Game and hosting decisions](docs/decisions/0001-game-and-hosting.md)
- [Environment](.env.example), [licenses and sources](docs/licenses.md) and [art notes](ART.md)
- [Issues](https://github.com/polarispixels/worm-quest/issues)

## Level notes

The painted garden uses the mock-up's coordinates. The lower net guards the southwest end of the bottom path so the eastern loop stays accessible. An opening connects the apple lane to the west. A short spur connects the lower hideout. Edit paths and rules in `src/quest.js`, drawing in `src/art.js` and `src/room.js`, and the Phaser scene and controls in `src/main.js`.

<details><summary>One route home</summary>

Start with Up. Turn right at the bean lane. Pass the first upward opening, eat the apple, then go up, right, down and right to HOME.

</details>
