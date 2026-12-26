# 0003. Crystal Cavern and travel tunnels

**Accepted and last verified** 2026-12-26

## Context

The second maze should offer a little more challenge and a new way to travel. Players already rely on dark hiding holes, generous turn timing and their saved Garden snacks.

## Decision

Unlock the cavern with the map. Use a separate route graph and share movement, hazards and turn buffering with the Garden. Keep the worm at 104 pixels per second. Add a third patrol and a choice between a long upper route and a blue spiral shortcut.

Entering either blue spiral places the worm at its twin. Clear its trail and queued input. Wait there off the patrol routes until the player chooses the indicated exit. Travel triggers only on entry. Plain holes still hide the worm.

The HOME door records completion without a quota. Menu travel never completes a maze. The cavern has its own collection and Golden Apple. Keep the Garden award condition unchanged.

## Saves

Continue using the [same browser key](0002-saved-progress.md). Read both version 1 and version 2. Write version 2 on the next discovery. It preserves Garden IDs, Home and map flags, and adds `levels.cavern` and `cavernComplete`. Merge both collections and unlocks before writing. Treat completion separately from finding all snacks. A version 1 reader leaves a newer save alone.

## Consequences

Players with an unlocked map can start Level 3 right away. Retries reset movement and patrols in the current maze. A reload still starts at Home once unlocked. Keep the [route tests](../../tests/quest.test.js) and the painted center lines in agreement when moving a wall or patrol.
