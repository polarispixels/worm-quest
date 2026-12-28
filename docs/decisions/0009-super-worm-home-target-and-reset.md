# 0009. Super Worm, the next maze at Home and a hidden reset

**Accepted and last verified** 2026-12-28

## Context

The owner asked for a power that lets the worm turn the tables on the creatures for a short time, in the spirit of classic arcade power-ups, with an item that belongs to Worm Quest. Home also offered Play garden after every reload or Pause shortcut, and there was no way to start over short of clearing site data. Tracked in issues 3, 4 and 5.

## Decision

### Super Worm

Each maze with creatures has one spicy red pepper: the Garden, Crystal Cavern, Mushroom Grotto and Sky. The Backyard has only sprinklers and gets none. Eating the pepper makes the worm a Super Worm for 8 seconds of game time. Pause and the award panel stop the clock. The worm glows, puffs steam and carries a timer bar. For the last 2 seconds the bar turns yellow and the glow blinks.

A Super Worm eats any creature it touches: a patrolling beetle, the purple Grotto bug, even while it sleeps or searches, or a bird in its dive. An eaten creature is gone for the rest of that try. Nets and sprinklers still end the attempt. When the time runs out, the remaining creatures can catch the worm again.

The pepper comes back on every try. It is a power, so it is not saved, does not count as a snack and does not affect the HOME door or the Golden Apple. The [simulation](../../src/quest.js) owns the timer and the eating. The [drawing](../../src/art.js) adds the pepper and the glow in code.

### Home offers the next maze

Arriving Home by a reload or the Pause shortcut now picks the first open maze without a checkmark. If Sky is waiting for a beanstalk, Home offers the Backyard. If every open maze is finished, Home keeps the maze the worm just left, or Sky after a reload. The button, the trophy and R all use that maze. A maze is called clear only when it has a checkmark.

### Hidden reset

Press 0 five times within three seconds, or tap the version number in Pause five times. A panel asks Start over? with Keep playing as the default. Enter, Space, Escape and P keep the game. Only choosing Erase everything clears the snacks, awards, checkmarks, map and beanstalk. The reset overwrites the save with an empty one in the current format and returns to the Garden.

## Alternatives

A pepper that counted as a snack would tie the door to a one-time power. Creatures that return after a rest would make a cleared path unsafe again without warning. A reset with no confirmation could erase a child's progress with a stray key.

## Consequences

A try in which the worm eats every creature is much easier, which suits a young player. A bird can be eaten only during its dive, so the Sky pepper mostly protects one crossing. Another tab that is still open keeps its own copy in memory and writes it back on its next pickup, so close other tabs before a reset. Check the pepper, the timer, one eaten creature in each of the four mazes and the reset by key and by touch during releases.
