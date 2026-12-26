# 0002. Keep found snacks and return Home

**Accepted and last verified** 2026-12-26

## Context

A beetle catch used to erase every snack. Players should be able to explore one tunnel at a time and revisit the garden from Home.

## Decision

Keep attempts in memory. Save discoveries immediately in the browser under `worm-quest.progress`. Version 1 stores unique snack IDs by level in `levels.garden` and two flags, `home` and `map`. Reaching the door unlocks Home. Opening the chest unlocks the map. Returning players start at Home once it is unlocked. A map visit freezes the current run until the player returns or leaves for Home.

Use the [pickup list](../../src/progress.js) to derive totals and the Golden Apple. An apple earns one bean and fills one spot in the collection. Finding all 11 snacks earns the award once. Keep existing IDs stable. Adding snacks to a released level would change the award condition, so preserve existing awards in a migration before doing so.

## Consequences

A save needs no account, server or personal data. It belongs to this browser and origin. A blocked store falls back to the current session. Ignore unknown IDs, malformed data and duplicate items. Merge discoveries from other tabs before each write. Leave future formats untouched. Test first visits in a separate browser profile to preserve real saves.
