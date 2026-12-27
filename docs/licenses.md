# Licenses and sources

**Last verified** 2026-12-26

The [lockfile](../package-lock.json) pins exact versions. Vite copies [third-party notices](../public/THIRD-PARTY-NOTICES.txt) into the [published build](https://polarispixels.github.io/worm-quest/THIRD-PARTY-NOTICES.txt). Check those notices against the installed license files when dependencies change.

| Component | Use | License |
| --- | --- | --- |
| [Phaser](https://github.com/phaserjs/phaser) | Rendering, input and game loop | MIT |
| [EventEmitter3](https://github.com/primus/eventemitter3) | Events inside Phaser | MIT |
| [Fredoka via Fontsource](https://fontsource.org/fonts/fredoka) | Local Latin font files, weights 600 and 700 | SIL Open Font License 1.1 |
| [Vite](https://github.com/vitejs/vite) | Development server, build and module preload helper | MIT for Vite core |

The nine background illustrations use the supplied game mock-up and built-in image generation. [Art notes](../ART.md) record their sources and prompts. The project draws the worm, beetles, birds, snacks and effects in code. The game uses no external datasets or remote font services.
