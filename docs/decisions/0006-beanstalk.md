# 0006. A permanent beanstalk

**Accepted and last verified** 2026-12-26

## Context

Give the beans a purpose without making a child repeat a maze or lose an earned award. A player who reached the chest without snacks also needs a way to plant.

## Decision

Put the soil at the left end of the Backyard starting path. The existing bean on that path guarantees a player can plant. Tap Go to soil or move left. At the patch, tap Plant bean or press Enter. The worm may also turn right and leave without planting.

One earned bean, including one from an apple, is enough. The first planting writes a permanent flag immediately. The counters still report every pickup once. Returning to the patch shows the grown vine. The [animation](../../src/stalk.js) skips to full height for reduced motion.

## Consequences

Save version 5 extends [version 4](0005-backyard.md) with `stalk`. Accept a grown stalk only with a map and a recognized pickup. Merge before planting to keep earlier discoveries and prevent a second planting. A reload during growth keeps the stalk. Growing it and reaching the Backyard door remain separate achievements.
