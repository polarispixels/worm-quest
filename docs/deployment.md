# Deployment and rollback

[Play Worm Quest](https://polarispixels.github.io/worm-quest/) and read the version beside the title. Open **Pause** to see it under **Restart garden** as well. The [Pages workflow](../.github/workflows/deploy.yml) serves the contents of `dist/` from the `/worm-quest/` path. The browser keeps [saved progress](decisions/0002-saved-progress.md) locally. There is no player database to restore. A rollback to a build without saves ignores the storage key. Leave it intact.

## Release

1. Check `git status --short --branch`, fetch the latest branch and tags with `git fetch origin --tags`, and compare `HEAD` with `origin/main`. Resolve unexpected changes before proceeding. Confirm the proposed tag is free locally and on the remote.
2. Choose the next semantic version. Run `npm version X.Y.Z --no-git-tag-version`, substituting the version number. Update the [changelog](../CHANGELOG.md), its comparison links and the [README status](../README.md#status) in the same commit. Use the verification date. Update the private project register separately.
3. On Node.js 24 run `npm ci`, `npm test`, `npm run build` and `npm run preview`. Check all five levels using the [routes home](../README.md#level-notes). Confirm the title bar and Pause show the intended version, the chest opens, and the map reaches all five destinations. Travel through both spirals, check a dark hiding hole, and reach HOME in the cavern. In the Grotto, check the head start, a pursuit around corners, a safe escape and the route to HOME. In the Backyard, wait at a bend, watch the warning and spray, then cross on green to HOME. Confirm retry after a catch or splash keeps the current maze and snacks. Reload and check that Home, the map, all four collections and completed mazes persist. Use a separate browser profile for first-visit checks. Check touch and keyboard after interface changes.
4. Stage only the intended files. Inspect `git diff --cached` and run `git diff --cached --check`. Follow the [review and commit rules](../CLAUDE.md#release). Commit, record the full hash with `git rev-parse HEAD`, and push `main` to `origin` without force.
5. Follow the [Actions run](https://github.com/polarispixels/worm-quest/actions/workflows/deploy.yml) for that hash. Installation, tests, build and artifact upload must pass before deployment. If a run fails, inspect the failed step. Dispatch the workflow on `main` to retry a transient failure only after confirming its current hash.
6. Open a fresh browser session at the live URL. Confirm the displayed version and rerun the smoke checks in step 3. If an old build appears, check the deployed hash, reload without cache and allow for Pages propagation. A green build alone does not verify the release.
7. Tag the verified commit with `git tag -a vX.Y.Z RELEASE_SHA -m "Worm Quest vX.Y.Z"`. Push only that tag with `git push origin refs/tags/vX.Y.Z`. Verify the peeled tag hash using `git ls-remote --tags origin`. Publish the GitHub release from that exact tag with the changelog entry. Confirm shipped issues closed and review remaining scope.

The original maze predates the version display. Its historical tag `v0.1.0` belongs to `d7f6567`. The treasure room first appeared in `b308660`. The release tag for Level 2 belongs on the commit that also carries its release metadata.

## Roll back safely

1. Identify the last working tag and the offending commit in Actions and `git log --oneline`. Check the working tree is clean. Preserve the failed run URL and commit hash.
2. On current `main`, use `git revert --no-commit BAD_SHA` for the faulty change. Revert dependent changes newest first if necessary. Inspect and reconcile the result. Keep the CI checks and version display, and preserve later unrelated fixes and prior changelog entries. If the scope is wrong, abort a conflicted revert with `git revert --abort` and reassess.
3. Ship the repaired tree as a new patch through the same release steps, including tests, independent review, CI and live verification. Do not force-push, move old tags or upload files directly to Pages.
