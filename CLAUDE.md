# Where authority lives

| Question | Source |
| --- | --- |
| What should the game do? | The project owner decides. [Play](README.md#play) describes the rules. [Decisions](docs/decisions/0001-game-and-hosting.md) explain the design. |
| How do we work? | This file sets the Worm Quest rules. The owner’s private [engineering standards](../../compass/04_Tactical-Playbooks/Polaris-Engineering-Standards.md) and [documentation guidelines](../../compass/04_Tactical-Playbooks/Polaris-Documentation-Guidelines.md) supply the defaults. |
| What shipped? | [Release tags](https://github.com/polarispixels/worm-quest/tags) identify commits. The [changelog](CHANGELOG.md) describes them. [package.json](package.json) supplies the game version at build time. |
| How do we ship or recover? | [Deployment and rollback](docs/deployment.md) and the [Pages workflow](.github/workflows/deploy.yml). |
| Where do we track work? | [GitHub Issues](https://github.com/polarispixels/worm-quest/issues). |

The two private links assume a local COMPASS checkout beside the directory containing the game repositories. Keep private materials outside this public repository.

## Rules

- Agree on the plan for multi-step features. Record changes to scope or architecture in `docs/decisions/`.
- Write a failing test before changing behavior. Cover bug fixes with regression tests. Keep tests offline.
- Keep the garden playable by touch and keyboard. Use the [art notes](ART.md) for the Kawaii characters and Cottagecore setting.
- Use plain language, absolute dates and no em dashes. Keep personal details out of issues.
- Give each issue one scope (`moscow:`), one `effort:` and one `type:` label. Revisit scope each release. Use `Closes #N` in the resolving commit body.
- Keep secrets out of the client, logs and commits. See [.env.example](.env.example). Report and rotate exposed credentials.

## Commands

Use Node.js 24. Run `npm ci` after cloning or changing dependencies. Use `npm run dev` to play locally. Run `npm test` and `npm run build` before claiming success. Use `npm run preview` for the built game.

## Release

The owner grants standing permission **for Worm Quest only** to commit and push coherent, tested, reversible changes when ready. Small commits make recovery practical. This replaces per-push confirmation for this repository. Preserve unrelated work and never rewrite published history.

Review the staged diff. Get an independent read-only review before integration, including a security review for deployment, secrets, authentication or external input. The lead decides when to ship. Every push to `main` triggers Pages. Follow the [release checklist](docs/deployment.md#release) and verify the live pause panel.

## Known traps

- Root-relative asset paths break the Pages subdirectory. Keep Vite’s relative base and Phaser’s loader path together.
- The walls are painted. Check route changes against the picture on both desktop and tablet.
- The level number and release version have different jobs. Check the release beside the title and in Pause on all three levels.
