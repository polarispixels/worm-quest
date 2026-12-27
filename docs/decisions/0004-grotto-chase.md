# 0004. Mushroom Grotto and a pursuing bug

**Accepted and last verified** 2026-12-26

## Context

The next maze should let a bug follow the worm around corners while giving players room to learn how to escape.

## Decision

Use one purple hunter in the Grotto. Its [route finder](../../src/chaser.js) uses Dijkstra’s algorithm on the same tunnel graph as the worm. At each junction, measure the distance to the worm from both ends of its current tunnel. Follow the shortest route to its current position. Finish each segment before turning during pursuit.

The hunter sleeps until the first move and gives the worm three seconds to get ahead. It runs at 78 pixels per second. The worm moves at 114 in all mazes. Keep patrol speeds and the 0.32-second late-turn allowance. Walls still stop the worm indefinitely with bugs active.

A dark hole or blue spiral breaks pursuit. The bug retreats along the tunnel network and stays harmless for three seconds after the worm emerges. Only the worm travels through spirals.

## Consequences

The Grotto is open with the map. Reaching the door and collecting all 15 snacks are independent achievements. Save version 3 adds `levels.grotto` and `grottoComplete` to [version 2](0003-crystal-cavern.md). Load versions 1 and 2 and merge discoveries into the new format on the next write. Retain each maze’s own snack IDs and award condition.

Check all three routes when movement changes. A faster worm can catch up to an existing beetle sooner even when the patrol is unchanged.
