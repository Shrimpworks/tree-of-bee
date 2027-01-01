# Releasing

Pushing a version tag publishes that version on npm, once every check has passed. It works the same as in [Scorecade](https://github.com/Baby-Grand-Amusements/scorecade/blob/main/docs/releasing.md). A version on npm can never be replaced, only followed by a newer one.

## The first release

npm can only connect a package to GitHub once the package exists. So the first version comes from your computer. You need an account on [npmjs.com](https://www.npmjs.com) with two-factor sign-in. npm shows the account's email address to everyone.

```bash
git switch main && git pull
npm ci && npm test && npm run test:package
npm login
npm publish
```

Then change the install command in `README.md` to `npm install tree-of-bee`, and take out the note that it isn't on npm yet.

## Connect GitHub

Do this right before the second release: the connection expires if nothing is published with it within two days. It needs npm 11.15 or newer.

```bash
npm trust github tree-of-bee --file release.yml --repository Shrimpworks/tree-of-bee --allow-publish
```

Then, in the settings of the package on npmjs.com, choose to require two-factor sign-in and to refuse tokens. That doesn't affect the connection. No password or token is stored on GitHub.

**Who can publish:** everyone who can write to this repository. A rule on GitHub that only lets admins create tags starting with `v` prevents releases by accident.

## Every later release

1. Set the new version in `package.json`, and run `npm install` so that `package-lock.json` follows.
2. Add a part to `CHANGELOG.md` with that version as its heading.
3. For a beta such as `0.2.0-beta.1`, set `publishConfig.tag` to `beta`, and back to `latest` for a finished version.
4. Once that is on `main` and its tests have passed:

```bash
git switch main && git pull
git tag v0.1.1
git push origin v0.1.1
```

**This publishes it, and can't be taken back.** If a check fails, or the tag isn't on `main` or doesn't match `package.json`, nothing is published. If it stops halfway, run the failed job again.

## If a version is bad

Release a newer one, and warn those who install the old one:

```bash
npm deprecate tree-of-bee@0.1.1 "Loses keys in Safari. Use 0.1.2."
```
