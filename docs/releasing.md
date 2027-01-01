# Releasing

Pushing a version tag publishes that version on npm, once every check has passed. It works the same as in [Scorecade](https://github.com/Baby-Grand-Amusements/scorecade/blob/main/docs/releasing.md). A version on npm can never be replaced, only followed by a newer one.

## The connection with GitHub

npm trusts one workflow to publish this package: `release.yml` in `Shrimpworks/tree-of-bee`, without an environment. No password or token is stored on GitHub. 0.1.0 was published by hand, because npm can only connect a package that exists. 0.1.1 was the first one from GitHub.

To look at the connection, or to set it up again, with npm 11.15 or newer:

```bash
npm trust list tree-of-bee
npm trust revoke tree-of-bee --id <id>
npm trust github tree-of-bee --file release.yml --repository Shrimpworks/tree-of-bee --allow-publish
```

A new connection expires if nothing is published with it within two days.

**If publishing fails with `ENEEDAUTH`**, this connection doesn't match, even if it looks like a login problem. Fix it, and then run the failed job again. The tag can stay.

**Who can publish:** everyone who can write to this repository. A rule on GitHub that only lets admins create tags starting with `v` prevents releases by accident.

## Every later release

1. Set the new version in `package.json`, and run `npm install` so that `package-lock.json` follows.
2. Add a part to `CHANGELOG.md` with that version as its heading.
3. For a beta such as `0.2.0-beta.1`, set `publishConfig.tag` to `beta`, and back to `latest` for a finished version.
4. Once that is on `main` and its tests have passed:

```bash
git switch main && git pull
git tag v0.1.2
git push origin v0.1.2
```

**This publishes it, and can't be taken back.** If a check fails, or the tag isn't on `main` or doesn't match `package.json`, nothing is published. If it stops halfway, run the failed job again.

## If a version is bad

Release a newer one, and warn those who install the old one:

```bash
npm deprecate tree-of-bee@0.1.1 "Loses keys in Safari. Use 0.1.2."
```
