# 0001. A static two-level game

**Accepted and last verified** 2026-12-26

## Context

The game needs to run from a link on a tablet or desktop. The illustrated garden has irregular paths. Reaching HOME should reward exploration even when the worm has no snacks.

## Decision

Use one Phaser scene and a [separate simulation](../../src/quest.js) for movement, hazards, snack counts and the transition into the burrow. Follow a graph of tunnel centers and allow early and slightly late turns. Keep the run in memory. Level 2 is a safe room where opening the chest completes the run. Replay creates a fresh simulation.

Build with Vite and publish static assets through GitHub Pages. Use the package version for the pause panel so a player can identify the build without covering the garden.

## Alternatives

Free movement with pixel collisions would follow the visible edges more closely but make small steering errors costly. A server could save progress across devices but would require accounts, storage and recovery procedures for short runs.

## Consequences

The simulation runs in local tests without a browser. Changes to the painting require a separate check of the route graph and touch targets. Reloading the page loses the current attempt. The maze and room share one snack count until replay.
