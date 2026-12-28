# 0008. Closed doors and a map that opens in order

**Accepted and last verified** 2026-12-28

## Context

Every maze opened as soon as the chest revealed the map, and HOME admitted a worm with no snacks. The owner wants each maze to ask for a full search and each new place to arrive as a surprise. Tracked in issues 1 and 2.

## Decision

The HOME door in a maze stays closed until every apple and bean in that maze has been found. Snacks still count once and survive catches, retries and reloads, so the door opens on whichever attempt finds the last one. A closed door is a wall in the [simulation](../../src/quest.js). A worm that asks for the closed door waits in front of it. The [drawing](../../src/art.js) darkens the door and adds a padlock with the number of snacks left. The status text says the same.

The map opens one stage at a time in the order Garden, Home, Cavern, Grotto, Backyard, Sky. Reaching HOME finishes a maze. Opening the chest finishes Home. Finishing a stage shows the next one. A stage that is not shown sits under a cloud with a question mark on the [map](../../src/map.js) and cannot be chosen by touch or keyboard.

Sky needs a finished Backyard and a grown beanstalk. Planting is still possible at any time. Climb to Sky appears once the Backyard is finished. A finished Backyard without a vine shows the Sky landmark as Grow vine, as before.

Existing saves keep their checkmarks. A maze with a checkmark stays finished and stays open for replays, even if it was finished out of order or with snacks missing. Its door is closed on a replay until the collection is complete. The Pause shortcut to Home remains for anyone who has reached Home.

## Alternatives

Keeping every opened maze in older saves would hide the new rule from current players. Recomputing checkmarks from the snack collections would take earned progress away. A padlock on a visible landmark would show what comes next and lose the surprise.

## Consequences

This supersedes the parts of [0001](0001-game-and-hosting.md), [0002](0002-saved-progress.md) and [0007](0007-sky.md) that let an empty-handed worm in and opened mazes with the map or the vine alone. A checkmark now implies a Golden Apple for new players. The save format stays at version 6 because the rules read existing fields. The [stage rules](../../src/progress.js) decide what is shown and open. Check a first visit, a save from v0.9.0 and each closed door during releases.
