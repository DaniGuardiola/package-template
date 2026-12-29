# My package template

My personal npm package template. TypeScript in, ESM out, checked and tested with Bun, and published to npm from GitHub Actions without tokens.

To start a package with it, follow [the setup](#set-up-a-new-package).

## What's included

- [Bun](https://bun.com) for almost everything: installing, testing, type checking, linting (with type-aware rules) and formatting.
- `tsc` for the build, which writes plain ESM, types and source maps to `dist`.
- [Changesets](https://changesets.dev) for versions, changelogs and releases.
- CI for pull requests: `check-format`, `check-types`, `lint` and `test`. The last one also packs the package and checks the result with [publint](https://publint.dev) and [Are the Types Wrong?](https://arethetypeswrong.github.io), then installs it in an empty project and imports it in Node.js.
- Publishing with [trusted publishing](https://docs.npmjs.com/trusted-publishers) and provenance, only from `main`.
- Forms for bug reports and feature requests.

## Commands

```sh
bun check             # check types
bun lint              # lint, add --fix to fix
bun fmt               # format
bun test              # run the tests
bun run build         # build to dist
bun run check:package # build, pack, and check what would be published
bun changeset         # describe a change for the next release
```

## Set up a new package

You need the [GitHub CLI](https://cli.github.com), logged in, and npm 11.15 or later.

### 1. Create the repository

This creates it from the template and applies the settings I use: squash merges only, auto-merge, a protected `main` that only admins can merge to, and an `npm` environment that only `main` can use.

```sh
REPO="your-github-user/my-package"

gh repo create "$REPO" --template DaniGuardiola/package-template --public --clone
cd "$(basename "$REPO")"

gh repo edit "$REPO" \
  --allow-update-branch \
  --delete-branch-on-merge \
  --enable-auto-merge \
  --enable-merge-commit=false \
  --enable-rebase-merge=false \
  --enable-squash-merge \
  --squash-merge-commit-message pr-title

# Protect main
gh api --method PUT "repos/$REPO/branches/main/protection" --input - <<'JSON'
{
  "required_status_checks": {
    "strict": true,
    "contexts": ["check-format", "check-types", "lint", "test"]
  },
  "required_pull_request_reviews": {
    "required_approving_review_count": 1,
    "require_last_push_approval": true
  },
  "enforce_admins": false,
  "restrictions": null,
  "lock_branch": true,
  "allow_fork_syncing": true
}
JSON

# Let Changesets open the release pull request
gh api --method PUT "repos/$REPO/actions/permissions/workflow" \
  -f default_workflow_permissions=read \
  -F can_approve_pull_request_reviews=true

# Only publish from main
gh api --method PUT "repos/$REPO/environments/npm" \
  -F "deployment_branch_policy[protected_branches]=false" \
  -F "deployment_branch_policy[custom_branch_policies]=true"
gh api --method POST "repos/$REPO/environments/npm/deployment-branch-policies" -f name=main
```

### 2. Make it yours

- In `package.json`, change `name`, `description`, `keywords`, `author`, `homepage`, `bugs` and `repository`. npm only accepts releases from the GitHub repository in `repository.url`, so it has to match exactly.
- Change the name and year in `LICENSE`.
- Replace the code, the tests and this README.

### 3. Publish the first version

npm can only trust a workflow for a package that exists, so the first version goes out from your machine. Remove `"private": true` from `package.json`, and then:

```sh
npm login
npm publish --access public
npm trust github --file publish.yml --env npm --allow-publish
```

The last command lets `publish.yml` publish from now on. Commit and push after that, not before, or the workflow will try to publish and fail.

**Release a second version within 2 days.** npm drops a trusted publisher that isn't used by then. If that happens, remove it with `npm trust revoke` (`npm trust list` shows its ID) and add it again.

Once the second version is out, block publishing with tokens. The workflow doesn't use one, so it keeps working:

```sh
npm access set mfa=publish
```

It's the same as choosing "Require two-factor authentication and disallow bypass 2fa tokens" in the package's settings on npmjs.com.

## Releases

1. Run `bun changeset` and commit the file it creates with your change.
2. When it lands on `main`, a pull request called "Version Packages" appears, or gets updated. Its checks wait until you click "Approve workflows to run".
3. Merge it to publish the new version to npm, with a git tag and a GitHub release.

## Contributing

Contributions are welcome, but I will need to agree to significant changes since this is, after all, my personal template. Feel free to open an issue to discuss it.
