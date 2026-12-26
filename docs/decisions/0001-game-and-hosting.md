# 0001. A static two-level game

**Accepted and last verified** 2026-12-26

## Context

The game needs to run from a link on a tablet or desktop. The illustrated garden has irregular paths. Reaching HOME should reward exploration even when the worm has no snacks.

## Decision

Use one Phaser scene and a [separate simulation](../../src/quest.js) for movement, hazards, snack counts and the transition into the burrow. Follow a graph of tunnel centers and allow early and slightly late turns. Keep the run in memory. Level 2 is a safe room where opening the chest completes the run. Replay creates a fresh simulation.

Build with Vite and publish static assets through GitHub Pages. Use the package version for the pause panel so a player can identify the build without covering the garden.

### Movement decision, December 26, 2026

The player wanted faster movement and time to choose a turn. Keep the worm moving between junctions and let it wait indefinitely at a blocked corner. A turn or reversal starts it moving again. Stopping at every junction would interrupt a clear run. Pausing the whole game at walls would make hiding holes unnecessary. Beetles keep patrolling, and the late-turn allowance scales with worm speed.

## Alternatives

Free movement with pixel collisions would follow the visible edges more closely but make small steering errors costly. A server could save progress across devices but would require accounts, storage and recovery procedures for short runs.

## Consequences

The simulation runs in local tests without a browser. Changes to the painting require a separate check of the route graph and touch targets. Reloading the page loses the current attempt. The [saved progress decision](0002-saved-progress.md) supersedes the original per-attempt snack count and chest ending.
