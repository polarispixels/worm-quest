# Worm Quest

Three underground mazes, a sunny Backyard, a Sky maze, a cozy home and a treasure map built in JavaScript with Phaser 4 and Vite. Find every apple and bean in a maze to open its HOME door in the upper right. Each maze you finish reveals the next place on the map.

## Status

**Version** v0.11.0

**Live** [Play Worm Quest](https://polarispixels.github.io/worm-quest/)

**Last verified** 2026-12-28

Check the version beside WORM QUEST on any level or open Pause.

## Play

- Tap a direction, swipe on the maze, or use the arrow keys or WASD. The worm moves until it reaches a wall or hiding hole. Landscape works best.
- Choose a turn early to take the next opening. The queued button turns gold. At a wall, the worm waits as long as you need. Turn or reverse to move again. Bugs can still catch you there.
- From the starting position, Up takes the first opening to the left. Down heads toward the lower tunnels.
- Apples and golden beans each add one bean. The apple counter tracks apples eaten. Each snack counts once, even after a catch or replay. Each maze has its own Golden Apple. Collect all 3 apples and 8 beans in the Garden, 4 apples and 9 beans in the Crystal Cavern, 5 apples and 10 beans in the Mushroom Grotto, 6 apples and 9 beans in the Backyard, or 6 apples and 10 beans in Sky. Take as many tries as you like. The HOME door stays closed, with a padlock and the number of snacks left, until you find them all. Pause shows progress in the current maze. The map shows each collection. Home shows the combined totals and the maze you can replay.
- Follow a path into a dark hole to hide automatically. Wait safely as long as you like, then follow the arrow to emerge.
- Eat the spicy red pepper to become a **Super Worm** for 8 seconds. A Super Worm eats any beetle, purple bug or diving bird it touches, and that creature stays gone for the rest of the try. Watch the timer bar above the worm. It turns yellow and the glow blinks when 2 seconds are left. The pepper comes back on every try and does not count as a snack. The Garden, Cavern, Grotto and Sky each have one. Nets and sprinklers still stop a Super Worm.
- Nets, bugs, sprinkler jets and diving birds end the attempt. Select Try again or press Enter. Your snacks stay found. Reaching HOME takes you straight into Level 2 with all your snacks.
- Open the chest with a tap, click, Enter or Space. Discover the crown and treasure map. Tap the open chest to see the shower again. The Play button and R start the next maze you have yet to finish, or the maze you just left when all of them are done. If Sky is waiting for a beanstalk, they take you to the Backyard.
- Choose Treasure map or press M. Tap a landmark, or steer with the arrow keys and press Enter or Space to visit. Close the map with × or Escape to return to the same spot. After unlocking the map you can also open it from any maze. A cloud with a question mark hides each place you have yet to reach. Reach HOME in a maze to reveal the next one.
- Pick **3 Cavern** for a tougher route with three patrolling beetles. Enter a glowing blue spiral to pop out of its twin. Press Left to leave the tunnel, or go back into it to travel in reverse. The plain dark holes still hide you safely.
- Pick **4 Grotto** to meet the purple lightning bug. It sleeps until you move and gives you a three-second head start. It can turn at junctions, but you are faster. Circle around, hide in a dark hole or take a blue spiral to shake it off. A question mark means it has lost your trail.
- Pick **5 Backyard** to weave through tall grass around two puddles. Wait at the bend before a sprinkler. A green arrow means go. A triangle means the jets are coming. You can finish crossing during the warning.
- To grow a **beanstalk**, choose Go to soil or head left from the Backyard start. You pass a bean on the way. At the soil patch, tap Plant bean or press Enter. One bean from any maze is enough. Choose Back to Backyard and go right to leave the patch. Once you have reached HOME in the Backyard, choose Climb to Sky or press Enter to climb.
- **6 Sky** appears when the Backyard is finished. Pick it to revisit the clouds. If the stalk has yet to grow, **Grow vine** takes you to the Backyard soil instead. Watch for winged shadows. Wait at a bend until the bird flies away, or reverse to dodge.
- Reach HOME in a maze to earn a checkmark on the map. Use the replay button or press R after finishing to try it again. Taking a shortcut home through the map or Pause leaves the checkmark for another run.
- Tap pause or press P or Escape to pause and resume. Switch away from the game during a run to auto-pause.

## Saved progress

Once you reach Home, you can go back there from Pause. Future visits start at Home. Your browser saves each pickup, Home, the map, the beanstalk and completed mazes on this device. Saves from before v0.10.0 keep their checkmarks. A maze with a checkmark stays open for replays. The map shows a maze when it or the stage before it has a checkmark. Sky needs a finished Backyard and a grown stalk. Planting keeps the snack counters and grows the stalk once. Each Golden Apple counts toward your awards at Home and stays on its landmark. Replaying resets movement and bugs, keeping your collection. Reloading ends the current attempt.

There is no account or sync between browsers. Clearing site data removes the save. To start over on purpose, press 0 five times quickly, or open Pause and tap the version number five times. Then choose Erase everything. Close other Worm Quest tabs first. If storage is unavailable, progress lasts until the page closes or reloads.

## Run it locally

Tested with Node.js 24.14. From the project folder, run `npm ci` for a clean install, then `npm run dev -- --host 127.0.0.1 --port 5187`. Open http://127.0.0.1:5187 on that computer. If the server is already running, just open the link.

- `npm test` checks gameplay, release metadata and the version in the title bar and Pause.
- `npm run build` creates the static production game in `dist/`.
- `npm run preview` serves that build on the URL printed by Vite.

## Where the docs are

- [Project rules and commands](CLAUDE.md)
- [Release history](CHANGELOG.md) and [deployment and rollback](docs/deployment.md)
- [Game and hosting decisions](docs/decisions/0001-game-and-hosting.md) and [saved progress](docs/decisions/0002-saved-progress.md)
- [Crystal Cavern and travel tunnels](docs/decisions/0003-crystal-cavern.md) and [the Grotto chase](docs/decisions/0004-grotto-chase.md)
- [Backyard and sprinklers](docs/decisions/0005-backyard.md) and [planting](docs/decisions/0006-beanstalk.md)
- [Sky and swooping birds](docs/decisions/0007-sky.md) and [closed doors and map order](docs/decisions/0008-closed-doors-and-map-order.md)
- [Super Worm, the next maze at Home and the hidden reset](docs/decisions/0009-super-worm-home-target-and-reset.md)
- [Environment](.env.example), [licenses and sources](docs/licenses.md) and [art notes](ART.md)
- [Issues](https://github.com/polarispixels/worm-quest/issues)

## Level notes

The painted garden uses the mock-up's coordinates. The lower net guards the southwest end of the bottom path so the eastern loop stays accessible. An opening connects the apple lane to the west. A short spur connects the lower hideout. Edit paths and rules in `src/quest.js`, the hunter in `src/chaser.js`, drawing in `src/art.js` and `src/room.js`, the map in `src/map.js`, pickups and saves in `src/progress.js`, and the Phaser scene and controls in `src/main.js`.

<details><summary>Garden route home</summary>

Start with Up. Turn right at the bean lane. Pass the first upward opening, eat the apple, then go up, right, down and right to HOME. Each route below reaches the door. Collect the rest of the snacks first to open it.

</details>

<details><summary>Crystal Cavern route home</summary>

Head right into the spiral. From the lower spiral, go left to the first upward turn, then up, left and up. Wait at the wall. When the beetle turns right and moves away, follow it. Take the first upward path, then turn right for HOME.

</details>

<details><summary>Mushroom Grotto route home</summary>

Go left, up and right into the blue spiral. Leave the other spiral to the left. Take the first upward turn, go right, then up and right to HOME.

</details>

<details><summary>Backyard route home</summary>

Go right until you stop, then up until you stop. Wait for a green arrow. Go right under the sunflower to reach HOME.

</details>

<details><summary>Sky route home</summary>

Head right and take the first turn up. Wait at the wall until the blue bird flies away. Go right, up, right and down. Turn right at the first opening for HOME.

</details>
