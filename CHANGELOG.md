# Changelog

This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.11.0] - 2026-12-28

### Added

- Super Worm mode. Eat the spicy red pepper in the Garden, Cavern, Grotto or Sky to glow for 8 seconds and eat any beetle, purple bug or diving bird you touch. Eaten creatures stay gone for that try. The pepper returns on every try.
- A hidden reset. Press 0 five times quickly, or tap the version number in Pause five times, then choose Erase everything to start from a first visit.

### Fixed

- Home no longer offers Play garden after every reload or Pause shortcut. It offers the next maze you have yet to finish, and calls a maze clear only when it is.

## [0.10.0] - 2026-12-28

### Changed

- The HOME door in every maze stays closed until you find all of its apples and beans. A padlock on the door counts the snacks left. Snacks stay found between tries, so the door opens on the run that finds the last one.
- The treasure map opens one place at a time. Reach HOME in a maze to reveal the next. A cloud with a question mark hides the places still to come.
- Sky needs a finished Backyard and a grown beanstalk. You can still plant at any time. Climb to Sky appears once the Backyard is finished.
- Earlier saves keep their checkmarks. A maze with a checkmark stays open for replays. The map shows a maze when it or the stage before it has a checkmark.

## [0.9.0] - 2026-12-26

### Added

- Level 6, Sky. Climb the beanstalk into the clouds or return on the treasure map. Grow vine takes you to the Backyard soil if you still need to plant.
- Three birds cast winged shadows before diving. Wait at a bend or turn back to dodge. A catch keeps the snacks you found.
- A Sky checkmark for reaching HOME and a fifth Golden Apple for all six apples and ten beans. Existing beanstalks unlock Sky immediately.

## [0.8.0] - 2026-12-26

### Added

- Plant one bean in the Backyard to grow a giant beanstalk. Go left from the start to find a bean and the soil patch. Tap Plant bean or press Enter to watch the leaves unfurl up to the clouds.
- The beanstalk stays grown across retries and reloads. Home and the treasure map remember it. Your snack totals, Golden Apples and maze checkmarks stay intact.

## [0.7.0] - 2026-12-26

### Added

- Level 5, the Backyard. Follow the paths around two puddles to the sunflower door. Find six apples and nine beans to earn another Golden Apple.
- Two sprinklers with green arrows, warning triangles and water jets. A splash ends the attempt and keeps your snacks.

### Changed

- The treasure map now has two rows with snack counts beside each maze. Home shows your award total and the collection for the maze you can replay. Earlier saves keep their progress.

## [0.6.0] - 2026-12-26

### Added

- Level 4, the Mushroom Grotto, is open to everyone with the treasure map. Collect all 15 snacks for its Golden Apple or reach HOME at any snack count for a checkmark.
- A purple bug that follows the worm around corners in the Grotto. Take the three-second head start, use a spiral or hide in a dark hole to escape.

### Changed

- The worm moves at 114 pixels per second in every maze, up from 104. Existing beetles keep their speeds.
- Home and the map show all three collections. Earlier saves retain their progress.

## [0.5.0] - 2026-12-26

### Added

- Level 3, the Crystal Cavern, with three patrolling beetles, two nets and two dark hiding holes. Choose it on the treasure map.
- Two matching blue spiral tunnels. Enter either one, then go left to leave its twin.
- A second Golden Apple for finding all 13 cavern snacks. Reach HOME at any snack count to mark the cavern complete.

### Changed

- Retries keep you in the current maze. Both collections and cavern completion survive reloads. Existing Garden saves keep their snacks and unlocks.
- The map and Home show both collections. Each maze shows its own counters.

## [0.4.0] - 2026-12-26

### Added

- A treasure map beside the crown in the chest. Tap a landmark or steer the worm between the garden and Home and press Enter to visit.
- A Golden Apple for finding all 11 garden snacks, with progress shown in Pause, at Home and on the map.

### Changed

- Each snack counts once. Catches, nets, retries and replays keep the collection. The browser saves it on this device along with Home and map access.
- Once reached, Home becomes the starting point for return visits. The door still opens at any snack count.

## [0.3.0] - 2026-12-26

### Changed

- The worm moves at 104 pixels per second, up from 93. Beetles keep their original speeds.
- Walls stop the worm until you turn or reverse. There is no time limit. Beetles can still catch you while you wait, and hiding holes remain safe.

## [0.2.1] - 2026-12-26

### Added

- A small version number beside WORM QUEST on both levels so players can check the release without pausing.

## [0.2.0] - 2026-12-26

### Added

- A furnished burrow with a treasure chest, a crown and a coin shower. Tap, click, or press Enter or Space to open it.
- A release number in Pause on both levels, with checks for the built game and release metadata.
- Project instructions, deployment and rollback steps, a design decision record and third-party notices.

### Changed

- Reaching HOME now takes the worm and its snacks straight to Level 2. Play again starts a fresh maze after the reveal.

## [0.1.0] - 2026-12-26

### Added

- The garden maze with buffered turns, two beetles, nets, hiding holes, apples and golden beans.
- Arrow keys, WASD, swipe and on-screen controls, pause, retry and a win screen at HOME.
- Automated tests and a GitHub Pages build.

[Unreleased]: https://github.com/polarispixels/worm-quest/compare/v0.11.0...HEAD
[0.11.0]: https://github.com/polarispixels/worm-quest/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/polarispixels/worm-quest/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/polarispixels/worm-quest/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/polarispixels/worm-quest/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/polarispixels/worm-quest/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/polarispixels/worm-quest/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/polarispixels/worm-quest/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/polarispixels/worm-quest/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/polarispixels/worm-quest/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/polarispixels/worm-quest/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/polarispixels/worm-quest/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/polarispixels/worm-quest/tree/v0.1.0
