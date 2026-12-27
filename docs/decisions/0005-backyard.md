# 0005. Crossing the Backyard

**Accepted and last verified** 2026-12-26

## Context

The first outdoor maze introduces timing without asking the player to dodge a beetle at the same time. Each crossing needs a safe place to watch the pattern.

## Decision

The Backyard opens with the treasure map. Show five destinations on two rows. Each maze has a snack count at its own landmark. Home shows the number of Golden Apples and progress in the maze available for replay.

Route the paths around two puddles. The bend before the sunflower door and the lower left bend have no forward exit. The worm can wait there indefinitely. Each sprinkler runs on an offset cycle.

| Signal | Seconds | Effect |
| --- | ---: | --- |
| Green arrow | 4 | Start crossing |
| Triangle and drops | 2.8 | Finish crossing or wait |
| Water jets | 1.6 | A head in the spray ends the attempt |

At 114 pixels per second, crossing from either waiting bend takes less than 2.4 seconds to clear the jets. Even the last instant of green gives time to finish. The warning and spray are distinct shapes with reduced motion enabled. Pause and the map freeze the cycle.

## Consequences

The [rules](../../src/quest.js) and [art](../../src/art.js) read the same sprinkler state. Check both crossings when speed or geometry changes. Save version 4 adds `levels.yard` and `backyardComplete` to [version 3](0004-grotto-chase.md). Earlier collections and unlocks merge on the next write. Collecting all 15 snacks earns a Golden Apple independently of reaching HOME.
